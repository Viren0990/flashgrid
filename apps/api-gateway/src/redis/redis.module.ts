import { Module, Global } from '@nestjs/common';
import Redis from 'ioredis'; // Import the default class

@Global() // 👈 This is the magic. It makes 'REDIS_CLIENT' available everywhere.
@Module({
  providers: [
    {
      provide: 'REDIS_CLIENT',
      useFactory: () => {
        return new Redis({
          host: 'localhost',
          port: 6379,
        });
      },
    },
  ],
  exports: ['REDIS_CLIENT'], // 👈 You MUST export it so other modules can use it
})
export class RedisModule {}
