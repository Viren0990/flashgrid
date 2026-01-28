import { Body, Controller, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
    constructor(private readonly paymentsService: PaymentsService) { }

    @Post('process') 
    @HttpCode(200)   
    @UseGuards(AuthGuard('jwt'))
    async create(@Body() body: { eventId: string }, @Req() req) {
        return this.paymentsService.create(req.user.id, body.eventId);
    }
}