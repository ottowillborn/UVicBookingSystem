import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() body: { user_email: string, password: string, user_permission: string }) {
    return this.authService.register(body.user_email, body.password, body.user_permission);
  }

  @Post('login')
  async login(@Body() body: { user_email: string, password: string }) {
    const user = await this.authService.validateUser(body.user_email, body.password);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    return this.authService.login(user);
  }
}
