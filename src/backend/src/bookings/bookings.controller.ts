import { Controller, Get, Post, UseGuards, Query, Body, Req, HttpException, HttpStatus } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateBookingDto } from './dto/create-booking.dto';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookings: BookingsService) {}

  @Get()
  async list(
    @Req() req: any,
    @Query('date') date: string,
    @Query('includeMasked') includeMasked?: string,
  ) {
    // if true, user info for other users hidden
    const includeMaskedBool = includeMasked === 'true';

    const currentUserId = req.user.userId;

    return this.bookings.findDate(date, includeMaskedBool, currentUserId);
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
  async createBooking(@Body() dto: CreateBookingDto, @Req() req: any) {
    return this.bookings.createBooking(dto, req.user.userId);
  }
}
