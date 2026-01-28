import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { EventsService } from './events.service';
import { AuthGuard } from '@nestjs/passport';
import { EventDto } from '@repo/types';

@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) { }

  @Post()
  //@UseGuards(AuthGuard('jwt'))
  async createEvent(@Body() eventDto: EventDto) {
    return this.eventsService.createEvent(eventDto);
  }

  @Get()
  @UseGuards(AuthGuard('jwt'))
  async getAllEvents() {
    return this.eventsService.getAllEvents();
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  async getEvent(@Param('id') id: string) {
    return this.eventsService.getEvent(id);
  }
}
