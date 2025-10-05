import { Module } from '@nestjs/common';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { DbAccessModule } from 'src/db-access/db-access.module';
import { LogsController } from './logs.controller';

@Module({
    imports: [DbAccessModule],
    controllers: [BookingsController,LogsController],
    providers: [BookingsService]
})
export class BookingsModule {}
