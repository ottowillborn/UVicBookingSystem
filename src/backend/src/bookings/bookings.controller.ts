import { Controller, Get, Post, UseGuards, Query, Body, Req, HttpException, HttpStatus, Put, Param, ParseIntPipe, Delete, ForbiddenException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiQuery, ApiParam, ApiBody } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DtoBooking } from '../data/booking.dto';

@ApiTags('Bookings')
@ApiBearerAuth('JWT-auth') // Enables JWT token input in Swagger UI
@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookings: BookingsService) { }

  @Get('user/:id')
  async listBookingsByUser(@Req() req: any, @Query('owner_id', ParseIntPipe) user_id: number) {
    const req_user_perms = req.user.permission;
    const req_user_id = req.user.userId;

    if (req_user_perms == 'admin' || req_user_perms == 'registrar' || req_user_id == user_id) {
      // admin and registrar can see any user's bookings
      // staff can see their own bookings
      return this.bookings.findByUser(user_id);
    }

    // should never get to this point anyways;
    throw new ForbiddenException('Invalid permission to view user bookings');
  }

  @Get()
  @ApiOperation({ summary: 'List bookings for a specific date' })
  @ApiQuery({
    name: 'date',
    required: true,
    description: 'Date to filter bookings (format: YYYY-MM-DD)',
    example: '2025-10-05',
  })
  @ApiResponse({ status: 200, description: 'List of bookings'})
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async list(@Req() req: any, @Query('date') date: string,) {
    // if true, user info for other users hidden

    const role = req.user.permission;

    const currentUserId = req.user.userId;

    const includeMasked = role === 'registrar' || role === 'admin';

    return this.bookings.findDate(date, includeMasked, currentUserId);
  }

  @Get('all')
  @ApiOperation({ summary: 'List all bookings (Admin only)' })
  @ApiResponse({ status: 200, description: 'All bookings retrieved' })
  @ApiResponse({ status: 403, description: 'Forbidden: Only administrators can access all bookings' })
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
  @ApiOperation({ summary: 'Create a new booking' })
  @ApiBody({
    description: 'Booking creation payload',
    type: DtoBooking,
    examples: {
      example: {
        summary: 'Example payload',
        value: {
          date: '2025-10-05',
          time: '14:30',
          resource_id: 3,
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Booking created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  async createBooking(@Req() req: any, @Body() dto: DtoBooking) {
    const user_id = req.user.userId;
    return this.bookings.createBooking(user_id, dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update an existing booking' })
  @ApiParam({ name: 'id', required: true, description: 'ID of the booking to update', example: 42 })
  @ApiBody({
    description: 'Updated booking data',
    type: DtoBooking,
  })
  @ApiResponse({ status: 200, description: 'Booking updated successfully'})
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Booking not found' })
  async updateBooking(@Req() req: any, @Body() dto: DtoBooking) {
    const user_id = req.user.userId;
    const user_perms = req.user.permission;

    if (user_perms == 'admin' || user_perms == 'registrar') {
      // admin can update any booking
      return this.bookings.updateBooking(user_id, dto);
    }
    if (user_id != dto.id) {
      throw new ForbiddenException('Invalid permission to update booking');
    }

    return this.bookings.updateBooking(user_id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a booking (Admin/Registrar or Owner only)' })
  @ApiParam({ name: 'id', required: true, description: 'ID of the booking to delete', example: 42 })
  @ApiResponse({ status: 200, description: 'Booking deleted successfully' })
  @ApiResponse({ status: 403, description: 'Invalid permission to delete booking' })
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
