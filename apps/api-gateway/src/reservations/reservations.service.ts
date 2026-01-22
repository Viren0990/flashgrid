import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class ReservationsService {
  constructor(
    @Inject('RESERVATIONS_SERVICE')
    private readonly reservationsService: ClientProxy,
  ) {}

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
