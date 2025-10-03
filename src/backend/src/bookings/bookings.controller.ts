import { Controller, Get, Post, UseGuards, Query, Body, Req, HttpException, HttpStatus } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { DtoBooking } from '../data/booking.dto';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookings: BookingsService) { }

  @Get()
  async list(@Req() req: any, @Query('date') date: string,) {
    // if true, user info for other users hidden

    const role = req.user.permission;

    const currentUserId = req.user.userId;

    const includeMasked = role === 'registrar' || role === 'admin';

    return this.bookings.findDate(date, includeMasked, currentUserId);
  }

  @Get('all')
  async listAll(@Req() req: any) {
    // Check for Administrator Permission
    const userRole = req.user.permission;
    if (userRole !== 'admin') {
      throw new HttpException(
        'Forbidden: Only administrators can access all bookings.',
        HttpStatus.FORBIDDEN,
      );
    }
    return this.bookings.findAll();
  }

  @Post()
  async createBooking(@Req() req: any, @Body() dto: DtoBooking) {

    const user_id = req.user.userId;
    return this.bookings.createBooking(user_id, dto);
  }
}
