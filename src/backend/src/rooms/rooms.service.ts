import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../db-access/db-access.module';

export type Room = {
  id: number;
  name: string;
  type: string;
  capacity: number;
  building: string;
  url: string | null;
};

@Injectable()
export class RoomsService {
  constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

  async findAll(): Promise<Room[]> {
    const res = await this.pool.query<Room>(
      'SELECT id, name, type, capacity, building, url FROM rooms ORDER BY building ASC'
    );
    return res.rows;
  }
}
