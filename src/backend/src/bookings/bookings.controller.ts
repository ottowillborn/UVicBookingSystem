import { Controller, Get, Post, UseGuards, Query, Body, Req, HttpException, HttpStatus, Put, Param, ParseIntPipe, Delete, ForbiddenException } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DtoBooking } from '../data/booking.dto';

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

  @Put(':id')
  async updateBooking(@Req() req: any, @Body() dto: DtoBooking) {
    const user_id = req.user.userId;
    console.log(req.user);

    return this.bookings.updateBooking(user_id, dto);
  }

  @Delete(':id')
  async deleteBooking(@Req() req: any, @Param('id') booking_id) {
    const req_user_perms = req.user.permission;
    if (req_user_perms == 'admin' || req_user_perms == 'registrar') {
      // admin can delete any booking
      return this.bookings.deleteBooking(booking_id);
    }

    const req_user_id = req.user.userId;
    const user_id_owner = await this.bookings.fetchBookingOwner(booking_id);
    if (req_user_id == user_id_owner) {
      // staff is deleting their own booking
      return this.bookings.deleteBooking(booking_id);
    }

    // should never get to this point anyways;
    // it would mean the frontend is screwed up
    throw new ForbiddenException('Invalid permission to delete booking');
  }
}
