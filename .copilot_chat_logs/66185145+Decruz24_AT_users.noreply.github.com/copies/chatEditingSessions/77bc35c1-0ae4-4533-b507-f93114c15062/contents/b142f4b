import { Module } from '@nestjs/common';
import { ApiService } from './api.service';
import { ApiController } from './api.controller';
import { DbAccessModule } from 'src/db-access/db-access.module';

@Module({
  imports: [DbAccessModule],
  controllers: [ApiController],
  providers: [ApiService],
})
export class ApiModule {}
