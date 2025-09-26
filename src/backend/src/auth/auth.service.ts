import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService
  ) {}

  async register(user_email: string, password: string, user_permission: string) {
    const hashed = await bcrypt.hash(password, 10);
    // Save user with hashed password
    const user = await this.usersService.create({
      user_email,
      user_permission,
      password: hashed,
    });
    return user;
  }

  async validateUser(user_email: string, password: string) {
    const user = await this.usersService.findByEmail(user_email);
    if (user && await bcrypt.compare(password, user.password)) {
      return user;
    }
    return null;
  }

  async login(user: any) {
    const payload = { email: user.user_email, sub: user.id, permission: user.user_permission };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}