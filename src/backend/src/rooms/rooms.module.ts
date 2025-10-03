import { Module } from '@nestjs/common';
import { RoomsController } from './rooms.controller';
import { RoomsService } from './rooms.service';
import { DbAccessModule } from '../db-access/db-access.module';

@Module({
  imports: [DbAccessModule],
  controllers: [RoomsController],
  providers: [RoomsService]
})
export class RoomsModule {}
