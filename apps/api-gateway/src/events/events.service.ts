import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { PrismaService } from '@repo/database';
import { EventDto } from '@repo/types';
import Redis from 'ioredis';
import { Inject } from '@nestjs/common';

@Injectable()
export class EventsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('REDIS_CLIENT') private readonly redis: Redis,
  ) { }

  async createEvent(data: EventDto) {
    try {
      const event = await this.prisma.event.create({ data });
      await this.redis.set(`event:${event.id}:stock`, event.totalTickets);
      //console.log(
      //  `[Redis] Initialized stock for event ${event.id} to ${event.totalTickets}`,
      //);
      return event;
    } catch {
      throw new InternalServerErrorException('Event creation failed');
    }
  }

  async getAllEvents() {
    try {
      return await this.prisma.event.findMany();
    } catch {
      throw new InternalServerErrorException('Event fetching failed');
    }
  }

  async getEvent(eventID: string) {
    try {
      return await this.prisma.event.findUnique({ where: { id: eventID } });
    } catch {
      throw new InternalServerErrorException('Event fetching failed');
    }
  }
}
