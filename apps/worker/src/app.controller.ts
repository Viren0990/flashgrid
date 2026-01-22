import { Controller } from '@nestjs/common';
import { AppService } from './app.service';
import {
  Ctx,
  EventPattern,
  Payload, // 👈 1. MAKE SURE THIS IS IMPORTED
  RmqContext
} from '@nestjs/microservices';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @EventPattern('reserve_ticket')
  async handleReserveTicket(
    @Payload() data: any,
    @Ctx() context: RmqContext,
  ) {
    const channel = context.getChannelRef();
    const originalMsg = context.getMessage();

    try {
      if (!data) {
        console.error('⚠️ Payload is undefined!');
        console.log('Raw Message Content:', originalMsg.content.toString());
      } else {
        console.log('📥 Received Data:', data);
      }
      if (data && data.userId && data.eventId) {
        await this.appService.reserveTicket(data.userId, data.eventId);
      } else {
        console.error('❌ Invalid Data Structure:', data);
      }

      channel.ack(originalMsg);

    } catch (error) {
      console.error('❌ Processing Error:', error);
      channel.ack(originalMsg);
    }
  }
}