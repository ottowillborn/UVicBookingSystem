import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { DbAccessModule } from './db-access/db-access.module';
import { RoomsModule } from './rooms/rooms.module';

@Module({
  imports: [UsersModule, AuthModule, DbAccessModule, RoomsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
