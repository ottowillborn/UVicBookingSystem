import { Inject, Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../db-access/db-access.module';
import { DtoBooking } from '../data/booking.dto';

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
    constructor(@Inject(PG_POOL) private readonly pool: Pool) { }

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
            SELECT *
            FROM bookings
            WHERE day = $1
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

    async createBooking(user_id: number, dto: DtoBooking) {
        const start_time = dto.start_time;
        const end_time = dto.end_time;

        if (end_time <= start_time) {
            throw new BadRequestException('End time must be after start time');
        }

        
        // conflict check to prevent double bookings
        const conflictQuery = `
            SELECT id
            FROM bookings
            WHERE room_id = $1
            AND day = $4
            AND (
                    -- New booking starts during an existing booking
                    (start_time < $2 AND end_time > $2)
                    -- New booking ends during an existing booking
                OR (start_time < $3 AND end_time > $3)
                    -- New booking completely contains an existing booking
                OR (start_time >= $2 AND end_time <= $3)
                    -- Existing booking completely contains the new booking
                    -- (start_time <= $2 AND end_time >= $3)
            )
            LIMIT 1;
        `;

        // query for any conflicting bookings
        const { rows: conflictRows } = await this.pool.query(conflictQuery, [dto.room_id, dto.start_time, dto.end_time, dto.day]);

        if (conflictRows.length > 0) {
            // A conflicting booking was found. Throw an error.
            throw new ConflictException('The requested time slot for this room is already booked.');
        }
        const result = await this.pool.query(`
            INSERT INTO bookings (room_id, user_id, title, day, start_time, end_time)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [dto.room_id, user_id, dto.title, dto.day, dto.start_time, dto.end_time]
        );

        // return the newly created booking
        return result.rows[0];
    }
}
