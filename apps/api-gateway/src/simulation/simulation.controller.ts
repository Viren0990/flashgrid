import { Controller, Post, Body, Inject, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { SimulationService } from './simulation.service';

@Controller('simulation')
export class SimulationController {
  private readonly logger = new Logger(SimulationController.name);
  private userIds: string[] = [];

  constructor(
    @Inject('RESERVATIONS_SERVICE') private readonly client: ClientProxy,
    private readonly simulationService: SimulationService,
  ) {
    // 1. Load User IDs into memory on startup
    this.loadUserIds();
  }

  private loadUserIds() {
    try {
      const filePath = path.join(__dirname, '../../src/data/users.json');
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      this.userIds = JSON.parse(fileContent);
      this.logger.log(`✅ Loaded ${this.userIds.length} test users for simulation.`);
    } catch (error) {
      this.logger.error('❌ Failed to load users.json. Did you run the seed script?');
    }
  }

  @Post('start')
  async startSimulation(@Body() body: { eventId: string; count?: number }) {
    const totalRequests = body.count || 10000;
    const eventId = body.eventId;

    if (!eventId) return { error: 'eventId is required' };
    if (this.userIds.length === 0) return { error: 'No users loaded.' };

    this.logger.log(`🚀 LAUNCHING SIMULATION: ${totalRequests} requests for Event ${eventId}`);

    this.simulationService.startMonitoring(body.eventId);

    let dispatched = 0;
    
    for (let i = 0; i < totalRequests; i++) {
      const userId = this.userIds[i % this.userIds.length];

      this.client.emit('reserve_ticket', {
        userId,
        eventId,
        isSimulation: true
      });

      dispatched++;
    }

    return {
      status: 'Simulation Started',
      message: `Dispatched ${dispatched} requests to RabbitMQ. Watch the dashboard!`,
      timestamp: new Date().toISOString(),
    };
  }
}