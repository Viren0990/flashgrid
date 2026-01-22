import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '@repo/database';
import Redis from 'ioredis';

@Injectable()
export class AppService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('REDIS_CLIENT') private readonly redis: Redis,
  ) { }

  async reserveTicket(userId: string, eventId: string) {
    console.log(`⚡ Processing ticket for User ${userId} on Event ${eventId}`);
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
      const ttl = 10;

      const result = await this.redis.eval(
        luaScript,
        2,
        stockKey,
        holdKey,
        ttl,
      );

      if (result === 1) {
        console.log('✅ Stock secured! Creating pending order...');
        try {
          await this.createPendingOrder(userId, eventId);
          await this.redis.publish('reservation_updates', JSON.stringify({
            TYPE: 'TICKET_RESERVED',
            userId,
            eventId,
            message: 'Success! You have 10 minutes to complete the payment.',
            timestamp: Date.now().toString(),
          }));

        } catch (dbError) {
          console.error('🔥 CRITICAL: DB Write Failed! initiating Rollback...', dbError);

          await this.redis.incr(stockKey);
          await this.redis.del(holdKey);

          console.log('♻️ Rollback complete. Stock restored.');

          await this.redis.publish('reservation_updates', JSON.stringify({
            TYPE: 'ERROR',
            userId,
            eventId,
            message: 'System error during reservation. Please try again.',
            timestamp: Date.now().toString(),
          }));
        }
      } else if (result === 0) {
        console.log('❌ SOLD OUT! Notify user...');
        await this.redis.publish('reservation_updates', JSON.stringify({
          TYPE: 'SOLD_OUT',
          userId,
          eventId,
          message: 'Sorry! The event is already sold out.',
          timestamp: Date.now().toString(),
        }));
      } else {
        console.error('⚠️ Event not initialized in Redis');
      }

    } catch (err) {
      console.error('❌ Error processing ticket reservation:', err);
    }
  }

  private async createPendingOrder(userId: string, eventId: string) {
    // Database write happens ONLY if Redis says "Yes"
    await this.prisma.reservation.create({
      data: {
        userId,
        eventId,
        status: 'PENDING',
      },
    });
    console.log('💾 Order saved to Postgres (PENDING)');
  }
}
