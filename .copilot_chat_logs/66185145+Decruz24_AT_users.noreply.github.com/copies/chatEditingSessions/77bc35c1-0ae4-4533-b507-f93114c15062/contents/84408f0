import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { DbAccessModule } from './db-access/db-access.module';
import { RoomsModule } from './rooms/rooms.module';
import { BookingsModule } from './bookings/bookings.module';
import { DbPopulateModule } from './data/db-populate.module';
import { ApiModule } from './api/api.module';
import { LogsModule } from './logs/logs.module';

@Module({
  imports: [UsersModule, AuthModule, DbAccessModule, RoomsModule, BookingsModule, DbPopulateModule, ApiModule, LogsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
