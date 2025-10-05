import { Controller, Post, Body, Get, UseGuards} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { DtoUser } from '../data/user.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new user account' })
  @ApiBody({
    description: 'User creation payload',
    type: DtoUser,
    examples: {
      example: {
        summary: 'Example user payload',
        value: {
          user_email: 'user@example.com',
          password: 'StrongPassword123',
          user_permission: 'staff',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'User successfully created'
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data or user already exists',
  })
  async create(@Body() createUserDto: DtoUser) {
    return this.usersService.create(createUserDto);
  }

  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard)
  @Get()
    @ApiOperation({ summary: 'Retrieve all users (Admin or Registrar only)' })
  @ApiResponse({
    status: 200,
    description: 'List of all registered users'
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized — missing or invalid JWT token',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden — insufficient permissions',
  })
  async findAll() {
    return this.usersService.findAll();
  }
}