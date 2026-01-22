import { Module, Global } from '@nestjs/common';
import Redis from 'ioredis';

@Global()
@Module({
    providers: [
        {
            provide: 'REDIS_CLIENT',
            useFactory: () => {
                const client = new Redis({
                    host: 'localhost', // Docker maps this port
                    port: 6379,
                });
                client.on('connect', () => console.log('✅ Worker connected to Redis!'));
                client.on('error', (err) => console.error('❌ Worker Redis Error:', err));
                return client;
            },
        },
    ],
    exports: ['REDIS_CLIENT'],
})
export class RedisModule { }