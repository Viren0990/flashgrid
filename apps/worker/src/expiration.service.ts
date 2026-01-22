import { Injectable, Inject, OnModuleInit, OnModuleDestroy } from "@nestjs/common";
import Redis from "ioredis"
import { PrismaService } from "@repo/database"

@Injectable()
export class ExpirationService implements OnModuleInit, OnModuleDestroy {
    private readonly subClient: Redis;

    constructor(
        @Inject("REDIS_CLIENT") private readonly redis: Redis,
        private readonly prisma: PrismaService
    ) {
        this.subClient = new Redis({ host: "localhost", port: 6379 });
    }

    async onModuleInit() {
        await this.subClient.subscribe('__keyevent@0__:expired');

        console.log('⏰ Expiration Listener Active: Watching for dead keys...');

        this.subClient.on('message', async (channel, message) => {
            if (message.startsWith('hold:')) {
                await this.handleExpiredReservation(message);
            }
        });
    }

    async onModuleDestroy() {
        console.log('🔌 Disconnecting Expiration Listener...');
        await this.subClient.unsubscribe();
        await this.subClient.quit();
    }

    private async handleExpiredReservation(key: string) {
        // Parse the key: "hold:eventId:userId"
        const [, eventId, userId] = key.split(':');

        console.log(`🔍 Checking expiration for User ${userId} on Event ${eventId}`);

        // 1. Fetch the current status from Postgres
        const order = await this.prisma.reservation.findFirst({
            where: {
                userId,
                eventId,
                status: 'PENDING' // 👈 ADD THIS LINE
            }
        });

        // SAFETY CHECK 🛡️
        // If no PENDING order exists, we are safe to stop.
        if (!order) {
            console.log(`🛑 No pending order found for User ${userId}. No action needed.`);
            return;
        }

        // 2. ATOMIC UPDATE (The Fix)
        // We use a Prisma transaction to ensure we don't Race Condition ourselves.
        // We update the DB first. If that fails (because someone else changed it), we don't touch Redis.
        try {
            await this.prisma.$transaction(async (tx) => {
                // A. Mark as CANCELLED immediately
                const update = await tx.reservation.updateMany({
                    where: { userId, eventId, status: 'PENDING' }, // Only update if still PENDING
                    data: { status: 'CANCELLED' }
                });

                // B. Only restore stock if we actually cancelled a row
                if (update.count > 0) {
                    await this.redis.incrby(`event:${eventId}:stock`, update.count);

                    await this.redis.publish('reservation_updates', JSON.stringify({
                        type: 'TICKET_EXPIRED',
                        userId,
                        eventId,
                        message: 'Time is up! Your reservation has been cancelled.',
                        timestamp: new Date().toISOString()
                    }));
                    console.log(`♻️ Stock restored: +${update.count} for Event ${eventId}.`);
                } else {
                    console.log(`⚠️ Race condition avoided. Order was already handled.`);
                }
            });
        } catch (error) {
            console.error('Error handling expiration:', error);
        }
    }
}
