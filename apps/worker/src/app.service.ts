import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '@repo/database';
import Redis from 'ioredis';

@Injectable()
export class AppService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('REDIS_CLIENT') private readonly redis: Redis,
  ) { }

  private readonly HOLD_DURATION = 100;

  async reserveTicket(userId: string, eventId: string) {
    await this.redis.incr('stats:processed');

    try {
      const luaScript = `
        local stock = tonumber(redis.call('GET', KEYS[1]))
        
        if stock == nil then
          return -1 -- Error: Event not found
        end

        if stock > 0 then
          redis.call('DECR', KEYS[1])
          redis.call('SETEX', KEYS[2], ARGV[1], "HELD")
          return 1 -- Success
        else
          return 0 -- Sold Out
        end
      `;

      const stockKey = `event:${eventId}:stock`;
      const holdKey = `hold:${eventId}:${userId}`;
      const ttl = this.HOLD_DURATION;

      const result = await this.redis.eval(
        luaScript,
        2,
        stockKey,
        holdKey,
        ttl,
      );

      if (result === 1) {
        await this.redis.incr('stats:success');
        try {
          await this.createPendingOrder(userId, eventId);
          await this.redis.publish('reservation_updates', JSON.stringify({
            userId,
            eventId,
            status: 'RESERVED',
            message: 'Success! You have 10 minutes to complete the payment.',
            expiresAt: Date.now() + this.HOLD_DURATION * 1000,
          }));

        } catch (dbError) {
        
          await this.redis.decr('stats:success');
          await this.redis.incr('stats:failed');

          await this.redis.incr(stockKey);
          await this.redis.del(holdKey);

          await this.redis.publish('reservation_updates', JSON.stringify({
            userId,
            eventId,
            status: 'ERROR',
            message: 'System error during reservation. Please try again.',
            expiresAt: Date.now() + this.HOLD_DURATION * 1000,
          }));
        }
      } else if (result === 0) {
        await this.redis.incr('stats:failed');
        await this.redis.publish('reservation_updates', JSON.stringify({
          userId,
          eventId,
          status: 'SOLD_OUT',
          message: 'Sorry! The event is already sold out.'
        }));
      } else {
        await this.redis.incr('stats:failed');
      }

    } catch (err) {
      await this.redis.incr('stats:failed');
    }
  }

  private async createPendingOrder(userId: string, eventId: string) {
    await this.prisma.reservation.create({
      data: {
        userId,
        eventId,
        status: 'PENDING',
      },
    });

  }
}