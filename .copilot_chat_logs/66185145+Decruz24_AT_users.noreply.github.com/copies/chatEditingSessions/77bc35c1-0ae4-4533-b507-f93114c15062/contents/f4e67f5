import { Module } from '@nestjs/common';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { DbAccessModule } from 'src/db-access/db-access.module';

@Module({
    imports: [DbAccessModule],
    controllers: [BookingsController],
    providers: [BookingsService]
})
export class BookingsModule {}
