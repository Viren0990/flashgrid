import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '@repo/database';
import Redis from 'ioredis'

@Injectable()
export class PaymentsService {
    constructor(private readonly prisma: PrismaService, @Inject('REDIS_CLIENT') private readonly redis: Redis) { }
    async create(userId: string, eventId: string) {
        try {
            const reservationn = await this.prisma.reservation.findFirst({
                where: {
                    eventId,
                    userId,
                    status: 'PENDING'
                }
            })
            if (!reservationn) {
                throw new Error('Reservation not found');
            }

            const key = `hold:${eventId}:${userId}`;
            await this.redis.del(key);
            console.log(`✅ Key ${key} deleted. Timer stopped.`);

            const reservation = await this.prisma.reservation.update({
                where: {
                    id: reservationn.id,
                },
                data: {
                    userId,
                    eventId,
                    status: 'CONFIRMED'
                }
            })

            await this.redis.publish('reservation_updates', JSON.stringify({
                type: 'TICKET_CONFIRMED',
                userId,
                eventId,
                message: 'Payment received! Your ticket is confirmed.',
                timestamp: new Date().toISOString()
            }));

            return { success: true, message: 'Payment processed' };
        } catch (e) {
            console.log(e);
            throw new Error('Payment Error');
        }
    }
}
