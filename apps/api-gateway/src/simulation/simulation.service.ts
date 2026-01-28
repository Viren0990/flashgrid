import { Inject, Injectable, Logger } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class SimulationService {
  private readonly logger = new Logger(SimulationService.name);
  private intervalId: NodeJS.Timeout | null = null;
  private lastProcessedCount = 0;
  private silenceCounter = 0; 

  constructor(@Inject('REDIS_CLIENT') private readonly redis: Redis) {}

  async startMonitoring(eventId: string) {
    this.stopMonitoring();

    
    
   
    await this.redis.set('stats:processed', 0);
    await this.redis.set('stats:success', 0);
    await this.redis.set('stats:failed', 0);
    this.lastProcessedCount = 0;
    this.silenceCounter = 0;

    this.intervalId = setInterval(async () => {
      await this.captureAndPublish(eventId);
    }, 500);
  }

  stopMonitoring() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      this.logger.log('🛑 Monitoring stopped (Simulation Complete).');
    }
  }

  private async captureAndPublish(eventId: string) {
    const [processed, success, failed, stock] = await Promise.all([
      this.redis.get('stats:processed'),
      this.redis.get('stats:success'),
      this.redis.get('stats:failed'),
      this.redis.get(`event:${eventId}:stock`),
    ]);

    const currentProcessed = Number.parseInt(processed || '0');
    
   
    const diff = currentProcessed - this.lastProcessedCount;
    const rps = diff * 2; 
    
    this.lastProcessedCount = currentProcessed;

   
    if (diff === 0 && currentProcessed > 0) {
        this.silenceCounter++;
        
        if (this.silenceCounter >= 10) { 
            this.stopMonitoring();
            await this.publishStats(currentProcessed, success, failed, stock, 0); 
            return;
        }
    } else {
        this.silenceCounter = 0;
    }

    await this.publishStats(currentProcessed, success, failed, stock, rps);
  }

  private async publishStats(processed, success, failed, stock, rps) {
      const stats = {
          processed: processed,
          success: Number.parseInt(success || '0'),
          failed: Number.parseInt(failed || '0'),
          stock: Number.parseInt(stock || '0'),
          rps: rps,
          timestamp: Date.now(),
      };
      await this.redis.publish('simulation_updates', JSON.stringify(stats));
  }
}