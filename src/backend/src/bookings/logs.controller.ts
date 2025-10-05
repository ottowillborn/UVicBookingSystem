import { Controller, Get, UseGuards, Req, HttpException, HttpStatus } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import * as fs from 'fs/promises';
import * as path from 'path';

@Controller('logs')
@UseGuards(JwtAuthGuard)
export class LogsController {
  @Get('audit')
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