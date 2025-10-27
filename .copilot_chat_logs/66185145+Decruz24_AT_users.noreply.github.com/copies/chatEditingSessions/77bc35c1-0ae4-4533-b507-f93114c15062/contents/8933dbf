import { Controller, Delete, Get, Post, UseGuards, Req } from '@nestjs/common';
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
  @ApiOperation({ summary: 'Generate new api key for user' })
  async generateApiKey(@Req() req: any) {
    const userId = req.user.userId;
    return this.apiService.generateApiKey(userId);
  }

  @Get('has-key') // Check if user has a api key
  @ApiOperation({ summary: 'Check user has api key' })
  async hasApiKey(@Req() req: any) {
    const userId = req.user.userId;
    return this.apiService.hasApiKey(userId);
  }

  @Delete('revoke-key') // Endpoint to revoke API key
  @ApiOperation({ summary: 'Revoke existing api key for user' })
  async revokeApiKey(@Req() req: any) {
    const userId = req.user.userId;
    return this.apiService.deleteApiKey(userId); // Pass true to indicate revocation
  }
}
