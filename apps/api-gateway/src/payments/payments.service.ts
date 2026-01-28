import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@repo/database';
import Redis from 'ioredis';

@Injectable()
export class PaymentsService {
    constructor(
        private readonly prisma: PrismaService,
        @Inject('REDIS_CLIENT') private readonly redis: Redis
    ) { }

    async create(userId: string, eventId: string) {
        try {
            const reservation = await this.prisma.reservation.findFirst({
                where: {
                    eventId,
                    userId,
                    status: 'PENDING'
                }
            });

            if (!reservation) {
                throw new NotFoundException('Reservation not found or expired');
            }

            const key = `hold:${eventId}:${userId}`;
            await this.redis.del(key);
           

            await this.prisma.reservation.update({
                where: { id: reservation.id },
                data: { status: 'CONFIRMED' }
            });


            await this.redis.publish('reservation_updates', JSON.stringify({
                userId,
                eventId,
                status: 'CONFIRMED',
                message: 'Payment received! Your ticket is confirmed.',
            }));

            return { success: true, message: 'Payment processed' };

        } catch (e) {
            console.error(e);
            throw new Error('Payment Processing Failed');
        }
    }
}