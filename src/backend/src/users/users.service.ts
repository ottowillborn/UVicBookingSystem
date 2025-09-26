import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  private pool: Pool;

  // Initialize the PostgreSQL connection pool
  constructor() {
    this.pool = new Pool({
      host: process.env.DB_HOST || 'db',
      port: 5432,
      user: process.env.DB_USER || 'dev',
      password: process.env.DB_PASSWORD || 'dev',
      database: process.env.DB_NAME || 'bookings',
    });
  }

  // Create a new user in the database
  async create(createUserDto: { user_email: string; password: string; user_permission: string }) {
    const { user_email, password, user_permission } = createUserDto;
    const result = await this.pool.query(
      'INSERT INTO users (user_email, password, user_permission) VALUES ($1, $2, $3) RETURNING *',
      [user_email, password, user_permission]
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