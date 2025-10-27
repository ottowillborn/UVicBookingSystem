import { Controller, Get, UseGuards, Req, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import * as fs from 'fs/promises';
import * as path from 'path';

@ApiTags('Logs')
@ApiBearerAuth('JWT-auth')
@Controller('logs')
@UseGuards(JwtAuthGuard)
export class LogsController {
  @Get('audit')
  @ApiOperation({ summary: 'Retrieve audit log file (Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Audit log file content returned as plain text',
    schema: { type: 'string', example: '2025-10-05T10:32:45Z - User 42 created booking #15\n...' },
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Only administrators can access logs.',
  })
  @ApiResponse({
    status: 404,
    description: 'Log file not found or cannot be read.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized or invalid JWT token.',
  })
  async getAuditLogs(@Req() req: any) {
    // Check for Administrator Permission
    const userRole = req.user.permission;
    if (userRole !== 'admin') {
      throw new HttpException(
        'Forbidden: Only administrators can access logs.',
        HttpStatus.FORBIDDEN,
      );
    }

    try {
      const logPath = path.join(process.cwd(), 'logs', 'app.log');
      const logContent = await fs.readFile(logPath, 'utf-8');
      return logContent;
    } catch (error) {
      throw new HttpException(
        'Log file not found or cannot be read',
        HttpStatus.NOT_FOUND,
      );
    }
  }
}