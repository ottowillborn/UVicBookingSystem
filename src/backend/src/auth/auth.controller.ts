import { Controller, Post, Body, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({
    description: 'User registration data',
    examples: {
      example: {
        summary: 'Example payload',
        value: {
          user_email: 'user@example.com',
          password: 'securePassword123',
          user_permission: 'admin',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'User successfully registered' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  async register(@Body() body: { user_email: string, password: string, user_permission: string }) {
    return this.authService.register(body.user_email, body.password, body.user_permission);
  }

  @Post('login')
  @ApiOperation({ summary: 'Authenticate a user and return a JWT' })
  @ApiBody({
    description: 'Login credentials',
    examples: {
      example: {
        summary: 'Example payload',
        value: {
          user_email: 'user@example.com',
          password: 'securePassword123',
        },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Login successful'})
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() body: { user_email: string, password: string }) {
    const user = await this.authService.validateUser(body.user_email, body.password);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    return this.authService.login(user);
  }
}
