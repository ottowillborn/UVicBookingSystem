import { Inject, Injectable, BadRequestException } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../db-access/db-access.module';
import { CreateBookingDto } from './dto/create-booking.dto';


export type Booking = {
  id: number;
  room_id: number;
  user_id: number;
  title: string;
  start_time: Date;
  end_time: Date;
};

export type AdminBooking = {
  id: number;
  room_name: string;
  user_email: string;
  title: string;
  start_time: Date;
  end_time: Date;
};

@Injectable()
export class BookingsService {
    constructor(@Inject(PG_POOL) private readonly pool: Pool) {}

    private toTimestamp(date: string, time12h: string): string {
        // date: "YYYY-MM-DD", time12h: "hh:mm AM/PM"
        const m = time12h.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
        if (!m) throw new BadRequestException(`Invalid time: ${time12h}`);
        let [_, hh, mm, mer] = m;
        let h = parseInt(hh, 10);
        if (mer.toUpperCase() === 'PM' && h !== 12) h += 12;
        if (mer.toUpperCase() === 'AM' && h === 12) h = 0;
        const HH = String(h).padStart(2, '0');
        // Return as "YYYY-MM-DD HH:MM:SS" for Postgres timestamp (no TZ)
        return `${date} ${HH}:${mm}:00`;
    }

    async findDate(date: string, includeMasked: boolean, currentUserId: number): Promise<Booking[]> {

        const query = `
            SELECT id, room_id, user_id, title, start_time, end_time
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

    async findAll(): Promise<AdminBooking[]> {
        // Query to get all bookings with user emails and room names
        const query = `
            SELECT
                b.id,
                b.room_id,
                b.user_id,
                b.title,
                b.start_time,
                b.end_time,
                u.user_email AS user_email,
                r.name AS room_name
            FROM
                bookings b
            JOIN
                users u ON b.user_id = u.id
            JOIN
                rooms r ON b.room_id = r.id
            ORDER BY
                b.start_time ASC;
        `;
        
        const res = await this.pool.query(query);

        return res.rows.map(row => {
            return row;
        });
    }


    async createBooking(dto: CreateBookingDto, userId: number) {
        const startTs = this.toTimestamp(dto.date, dto.time);
        const endTs   = this.toTimestamp(dto.date, dto.endTime);
        const roomId  = Number(dto.roomId);

        if (endTs <= startTs) {
        throw new BadRequestException('endTime must be after time');
        }

        // TODO: conflict check to prevent double bookings

        // NOTE: this assumes you have a title column. If not, see the note below.
        const q = `
        INSERT INTO bookings (room_id, user_id, title, start_time, end_time)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, room_id, user_id, title, start_time, end_time;
        `;
        const { rows } = await this.pool.query(q, [roomId, userId, dto.title, startTs, endTs]);
        return rows[0];
    }
}
