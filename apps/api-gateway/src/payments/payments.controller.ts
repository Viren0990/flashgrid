import { Body, Controller, HttpCode, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
    constructor(private readonly paymentsService: PaymentsService) { }
    @Post(':eventId')
    @HttpCode(201)
    @UseGuards(AuthGuard('jwt'))
    async create(@Body() body: any, @Req() req, @Param('eventId') eventId: string) {
        this.paymentsService.create(req.user.id, eventId);
    }
}
