import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';
import Redis from "ioredis"
import { PrismaService } from "@repo/database"

@Injectable()
export class ReservationsService {
  constructor(
    @Inject('RESERVATIONS_SERVICE')
    private readonly reservationsService: ClientProxy,
    @Inject('REDIS_CLIENT') private readonly redis: Redis,
    private readonly prisma: PrismaService,
  ) { }

  async getReservationSystem(userId: string, eventId: string) {
    const reservation = await this.prisma.reservation.findFirst({
      where: { userId, eventId, status: 'PENDING' }
    });

    if (!reservation) {
      return { status: 'IDLE' };
    }
    const holdKey = `hold:${eventId}:${userId}`;
    const ttl = await this.redis.ttl(holdKey);
    if (ttl <= 0) {
      // Edge case: Postgres says PENDING, but Redis says Expired. 
      // We treat this as EXPIRED.
      return { status: 'EXPIRED' };
    }
    return {
      status: 'RESERVED',
      expiresAt: Date.now() + (ttl * 1000) // Convert seconds to future timestamp
    };
  }

  async reserveTicket(userId: string, eventId: string) {
    try {
      await lastValueFrom(
        this.reservationsService.emit('reserve_ticket', { userId, eventId }),
        { defaultValue: true },
      );
      return true;
    } catch {
      return false;
    }
  }
}
