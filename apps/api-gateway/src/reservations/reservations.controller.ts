import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { ReservationsService } from './reservations.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservationsService: ReservationsService) { }

  @Post('reserve-ticket/:id')
  @HttpCode(HttpStatus.ACCEPTED)
  @UseGuards(AuthGuard('jwt'))
  async reserveTicket(
    @Param('id') eventId: string,
    @Req() req: Request & { user: { id: string } },
  ) {
    const success = await this.reservationsService.reserveTicket(req.user.id, eventId);
    if (!success) {
      throw new HttpException('Queue unavailable', HttpStatus.SERVICE_UNAVAILABLE);
    }
    return {
      status: 'queued',
      message: 'Ticket request received. Check your dashboard for confirmation.'
    };
  }

  @Get('status/:eventId')
  @UseGuards(AuthGuard('jwt'))
  async getReservationStatus(
    @Param('eventId') eventId: string,
    @Req() req: Request & { user: { id: string } },
  ) {
    const reservationSystem = await this.reservationsService.getReservationSystem(req.user.id, eventId);
    return reservationSystem;
  }
}
