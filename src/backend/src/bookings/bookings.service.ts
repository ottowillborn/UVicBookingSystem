import { Inject, Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../db-access/db-access.module';


export type Booking = {
  id: number;
  room_id: number;
  user_id: number;
  start_time: Date;
  end_time: Date;
};

@Injectable()
export class BookingsService {
    constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

    async findDate(date: string, includeMasked: boolean, currentUserId: number): Promise<Booking[]> {
        // const res = await this.pool.query<Booking>(
        //   'SELECT id, room_id, user_id, start_time, end_time FROM bookings ORDER BY id ASC'
        // );
        // return res.rows;

        // const query = `
        //     SELECT id, room_id, user_id, start_time, end_time
        //     FROM bookings
        //     WHERE start_time >= $1::date
        //     AND end_time <  ($1::date + INTERVAL '1 day')
        //     ORDER BY id ASC;
        // `;

        const query = `
            SELECT id, room_id, user_id, start_time, end_time
            FROM bookings
            WHERE start_time::date = $1::date
            ORDER BY id ASC;
        `;

        const res = await this.pool.query(query, [date]);

        return res.rows.map(row => {
        if (!includeMasked && row.user_id !== currentUserId) {
            // mask other users’ bookings
            return { ...row, user_id: null };
        }
        return row;
        });
    }
}
