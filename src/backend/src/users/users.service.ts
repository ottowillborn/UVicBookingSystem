import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../db-access/db-access.module';
import { DtoUser } from '../data/user.dto';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {

  // Initialize the PostgreSQL connection pool
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  // Create a new user in the database
  async create(user_dto: DtoUser) {
    const result = await this.pool.query(
      'INSERT INTO users (user_email, password, user_permission) VALUES ($1, $2, $3) RETURNING *',
      [user_dto.user_email, user_dto.password, user_dto.user_permission]
    );
    return result.rows[0];
  }

  async findAll() {
    const result = await this.pool.query('SELECT * FROM users');
    return result.rows;
  }

  async findByEmail(user_email: string) {
    const result = await this.pool.query('SELECT * FROM users WHERE user_email = $1', [user_email]);
    return result.rows[0];
  }
}