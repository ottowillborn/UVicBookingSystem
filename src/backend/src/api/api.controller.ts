import { Controller, Post, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ApiService } from './api.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@ApiTags('API')
@ApiBearerAuth('JWT-auth')
@Controller('api')
@UseGuards(JwtAuthGuard)
export class ApiController {
  constructor(private readonly apiService: ApiService) {}

  @Post('generate-key') // Endpoint to generate a new API key
  @ApiOperation({ summary: 'Create a new booking' })
  async generateApiKey(@Req() req: any) {
    const userId = req.user.userId;
    return this.apiService.generateApiKey(userId);
  }
}
