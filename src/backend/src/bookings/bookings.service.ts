import { Inject, Injectable, BadRequestException, ConflictException, Logger } from '@nestjs/common';
import { Pool } from 'pg';
import { PG_POOL } from '../db-access/db-access.module';
import { DtoBooking, isTimeValid } from '../data/booking.dto';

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

/**
 * Middleman between the endpoints and the database.
 * Responsible for creating, fetching, updating, and deleting bookings.
 */
@Injectable()
export class BookingsService {
    private readonly logger = new Logger(BookingsService.name);

    constructor(@Inject(PG_POOL) private readonly pool: Pool) { }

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

    /**
     * Fetch all bookings made by a given user.
     * @param user_id owner of the booking
     * @returns List of booking DTOs
     */
    async findByUser(user_id: number): Promise<Booking[]> {
        const query = `
            SELECT
                b.id,
                b.room_id,
                b.user_id,
                b.title,
                b.start_time,
                b.end_time,
                b.active,
                b.day,
                u.user_email AS user_email,
                r.name AS room_name
            FROM
                bookings b
            JOIN
                users u ON b.user_id = u.id
            JOIN
                rooms r ON b.room_id = r.id
            WHERE
                b.user_id = $1
            ORDER BY
                b.start_time ASC;
        `;

        const res = await this.pool.query(query, [user_id]);

        return res.rows.map(row => {
            return row;
        });
    }

    /**
     * Fetches all bookings from the database.
     * @returns List of booking DTOs
     */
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
                b.active,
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

    static validate(dto: DtoBooking) {
        if (!isTimeValid(dto)) throw new BadRequestException(
            'End time must be after start time'
        );
    }

    /**
     * Creates a new booking.
     * @param user_id booking owner
     * @param dto new booking dto from frontend
     * @returns the new booking dto as fetched from postgres
     */
    async createBooking(user_id: number, dto: DtoBooking) {
        BookingsService.validate(dto);


        // conflict check to prevent double bookings
        const conflictQuery = `
            SELECT id
            FROM bookings
            WHERE room_id = $1
            AND day = $4
            AND active = true
            AND (
                start_time < $3 -- Existing booking starts before the new booking ends
                AND end_time > $2 -- Existing booking ends after the new booking starts
            )
            LIMIT 1;
        `;

        // query for any conflicting bookings
        const { rows: conflictRows } = await this.pool.query(conflictQuery, [dto.room_id, dto.start_time, dto.end_time, dto.day]);
        console.log(conflictRows);

        const isActive = (r: any) => r.active === true || r.active === 1 || r.active === 'true';

        if (conflictRows.length > 0) {
            // if (conflictRows.some(isActive)) {
            //     // A conflicting booking was found. Throw an error.
            //     throw new ConflictException('The requested time slot for this room is already booked.');
            // }
            throw new ConflictException('The requested time slot for this room is already booked by another reservation.');
            
            
        }
        const result = (await this.pool.query(`
            INSERT INTO bookings (room_id, user_id, title, day, start_time, end_time)
            VALUES ($1, $2, $3, $4, $5, $6)
            RETURNING *`,
            [dto.room_id, user_id, dto.title, dto.day, dto.start_time, dto.end_time]
        )).rows[0];

        this.logger.log(`Booking created: ID=${result.id}, User=${user_id}, Room=${dto.room_id}, Day=${dto.day}, Time=${dto.start_time}-${dto.end_time}`);
        
        return result;
    }

    /**
     * Update a booking's parameters.
     * @param user_id owner of the booking
     * @param dto current booking dto
     * @returns the updated booking dto
     */
    async updateBooking(user_id: number, dto: DtoBooking) {
        BookingsService.validate(dto);

        // conflict check to prevent double bookings
        // Note: We must exclude the booking being updated (dto.id)
        const conflictQuery = `
            SELECT id
            FROM bookings
            WHERE room_id = $1
            AND day = $4
            AND id != $5 -- Exclude the current booking being updated
            AND (
                start_time < $3 -- Existing booking starts before the new booking ends
                AND end_time > $2 -- Existing booking ends after the new booking starts
            )
            LIMIT 1;
        `;

        // The parameters are: room_id ($1), start_time ($2), end_time ($3), day ($4), and the ID of the booking being updated ($5)
        const { rows: conflictRows } = await this.pool.query(conflictQuery, [dto.room_id, dto.start_time, dto.end_time, dto.day, dto.id]);

        if (conflictRows.length > 0) {
            // A conflicting booking was found. Throw an error.
            throw new ConflictException('The requested time slot for this room is already booked by another reservation.');
        }

        const result = (await this.pool.query(`
            UPDATE bookings
            SET
                room_id = $1,
                title = $2,
                day = $3,
                start_time = $4,
                end_time = $5
            WHERE
                id = $6 AND
                user_id = $7
            RETURNING *`,
            [dto.room_id, dto.title, dto.day, dto.start_time, dto.end_time, dto.id, user_id]
        )).rows[0];

        this.logger.log(`Booking updated: ID=${dto.id}, User=${user_id}, Room=${dto.room_id}, Day=${dto.day}, Time=${dto.start_time}-${dto.end_time}`);

        return result;
    }

    /**
     * Fetch the owner of a booking.
     * @param booking_id booking to query
     * @returns `user_id` of the owner
     */
    async fetchBookingOwner(booking_id: number) {
        return (await this.pool.query(`
            SELECT user_id
            FROM bookings
            WHERE id = $1
            LIMIT 1`,
            [booking_id]
        )).rows[0].user_id;
    }

    /**
     * Delete a booking by its id.
     * @param booking_id id of the booking
     * @returns the booking deleted
     */
    async deleteBooking(booking_id: number) {
        const result = (await this.pool.query(`
            UPDATE bookings
            SET
                active = false
            WHERE
                id = $1
            RETURNING *`,
            [booking_id]
        )).rows[0];

        this.logger.log(`Booking deleted: ID=${booking_id}`);
        
        return result;
    }
}
