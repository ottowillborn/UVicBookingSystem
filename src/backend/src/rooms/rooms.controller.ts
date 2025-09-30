import { Controller, Get, UseGuards } from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('rooms')
@UseGuards(JwtAuthGuard) // require login
export class RoomsController {
  constructor(private readonly rooms: RoomsService) {}

  @Get()
  async list() {
    return this.rooms.findAll();
  }
}
