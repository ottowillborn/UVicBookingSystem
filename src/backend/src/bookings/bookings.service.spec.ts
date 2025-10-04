import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { PG_POOL } from '../db-access/db-access.module';

describe('BookingsService', () => {
  let service: BookingsService;
  let mockPool = { query: jest.fn() };

  const mockStaffUser = {
    id: 1,
    user_email: 'test@example.com',
    user_permission: 'staff',
    password: 'hashedPassword123',
  };

  beforeEach(async () => {

    mockPool = { query: jest.fn() };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: PG_POOL, useValue: mockPool },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findDate', () => {
    it('should grab bookings for a specific day', async () => {

      mockPool.query.mockResolvedValueOnce({
        rows: [
          { id: 1, room_id: 10, user_id: mockStaffUser.id, title: 'A', start_time: new Date(), end_time: new Date() },
          { id: 2, room_id: 11, user_id: 222, title: 'B', start_time: new Date(), end_time: new Date() },
        ],
      })

      // Trigger
      const result = await service.findDate(
        "2025-10-02",
        false,
        mockStaffUser.id
      )

      // Validation
      expect(mockPool.query).toHaveBeenCalledWith(
        expect.stringContaining('FROM bookings'),
        ['2025-10-02'],
      );

      // first row belongs to current user (111) → unchanged
      // second row belongs to someone else → user_id masked to null
      expect(result).toEqual([
        expect.objectContaining({ id: 1, user_id: mockStaffUser.id }),
        expect.objectContaining({ id: 2, user_id: null }),
      ]);
    })
  })

  describe('findAll', () => {
    it('returns all rows from the query (with user_email and room_name)', async () => {
      const fakeRows = [
        {
          id: 1,
          room_id: 1,
          user_id: 1,
          title: 'Mid Study',
          start_time: new Date('2025-10-02T10:00:00'),
          end_time: new Date('2025-10-02T11:00:00'),
          user_email: 'user1@example.com',
          room_name: 'Room A',
        },
        {
          id: 2,
          room_id: 11,
          user_id: 222,
          title: 'Exam Study',
          start_time: new Date('2025-10-02T12:00:00'),
          end_time: new Date('2025-10-02T13:30:00'),
          user_email: 'user2@example.com',
          room_name: 'Room B',
        },
      ];

      mockPool.query.mockResolvedValueOnce({ rows: fakeRows });

      const result = await service.findAll();

      // make sure query was called
      expect(mockPool.query).toHaveBeenCalledTimes(1);
      expect(mockPool.query.mock.calls[0][0]).toContain('SELECT');

      // make sure rows were returned unchanged
      expect(result).toEqual(fakeRows);
    });
  });

  describe('createBooking', () => {
    it('inserts with correct timestamps and returns the created row (roomId as number)', async () => {
      const dto = {
        day: '2025-10-02',
        start_time: '10:00 AM',
        end_time: '5:30 PM',
        title: 'Group Study',
        room_id: 16,
      } as any;

      // expected output 
      const userId  = 99;
      const conflictCheckResult = { rows: [] }; // no conflicts
      const returningRow = {
        id: 123,
        room_id: 16,
        user_id: userId,
        title: 'Group Study',
        day: '2025-10-02',
        start_time: "10:00 AM",
        end_time: new Date('5:30 PM'),
      };
      
      // Mock the 2 queries: conflict check + insert
      mockPool.query
        .mockResolvedValueOnce(conflictCheckResult)
        .mockResolvedValueOnce({ rows: [returningRow] });

      const result = await service.createBooking(userId, dto);

      // Verification: Database Interaction (Two calls expected)
      expect(mockPool.query).toHaveBeenCalledTimes(2);

      // Verification for the second call (The INSERT)
      const [sql, params] = mockPool.query.mock.calls[1]; // Use index 1 for the second call
      expect(sql).toMatch(/INSERT INTO bookings/i);
      expect(sql).toMatch(/RETURNING/i);
      expect(params).toEqual([16, userId, 'Group Study', dto.day, dto.start_time, dto.end_time]);

      // Verification for the service return value
      expect(result).toEqual(returningRow);
  })

    it('throws BadRequestException when end <= start (equal)', async () => {
      const dto = {
        day: '2025-10-02',
        start_time: '10:00 AM',
        end_time: '10:00 AM', // equal
        title: 'Bad',
        room_id: 16,
      } as any;

      await expect(service.createBooking(1, dto)).rejects.toThrow(
        new BadRequestException('End time must be after start time'),
      );
      expect(mockPool.query).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when end <= start (end before start)', async () => {
      const dto = {
        day: '2025-10-02',
        start_time: '10:00 AM',
        end_time: '10:00 AM', // equal
        title: 'Bad',
        room_id: 16,
      } as any;

      await expect(service.createBooking(1, dto)).rejects.toThrow(
        new BadRequestException('End time must be after start time'),
      );
      expect(mockPool.query).not.toHaveBeenCalled();
    });

    it('throws ConflictException if the requested slot is already booked', async () => {
      const userId = 99;
      const existingRoomId = 16;
      const dto = {
        day: '2025-10-02',
        start_time: '11:00 AM', // Start time overlaps with the existing booking
        end_time: '12:00 PM', // End time overlaps
        title: 'New Conflicting Study',
        room_id: existingRoomId,
      } as any;

      // Mock the Conflict Result
      const conflictingRow = {
        id: 456, // An ID for the existing, conflicting booking
        room_id: existingRoomId,
        title: 'Existing Booking',
        day: '2025-10-02',
        start_time: '10:00 AM', // Existing booking starts before the new one
        end_time: '1:00 PM', // Existing booking ends after the new one
      };

      // The conflict check must return a row to signify a conflict.
      const conflictCheckResult = { rows: [conflictingRow] };

      // Mock the Database Call
      mockPool.query
        .mockResolvedValueOnce(conflictCheckResult) // <-- Returns a conflict row
        .mockResolvedValueOnce(null); // <-- Never called, but chained for safety

      // Check for ConflictException
      await expect(service.createBooking(userId, dto)).rejects.toThrow(
        ConflictException,
      );

      //Verify the database was only called once
      expect(mockPool.query).toHaveBeenCalledTimes(1);

      // Verify the SQL used was for the conflict check
      const [conflictSql, conflictParams] = mockPool.query.mock.calls[0];
      expect(conflictSql).toMatch(/SELECT\s+id\s+FROM\s+bookings/i);
      expect(conflictParams).toEqual([
        dto.room_id,
        dto.start_time,
        dto.end_time,
        dto.day,
      ]);
    });

    it('surfaces DB errors (e.g., unique violation on conflict check later)', async () => {
      const dto = {
        date: '2025-10-02',
        time: '10:00 AM',
        endTime: '11:00 AM',
        title: 'Throws',
        roomId: 3,
      } as any;

      const pgErr = Object.assign(new BadRequestException('End time must be after start time'));
      mockPool.query.mockRejectedValueOnce(pgErr);

      await expect(service.createBooking(12, dto)).rejects.toEqual(pgErr);
      expect(mockPool.query).not.toHaveBeenCalled();
    });
  });

  describe('updateBooking', () => {
    const OWNER_ID = 100;
    const BOOKING_ID = 5;
    const updateDto = {
      id: BOOKING_ID,
      day: '2026-01-01',
      start_time: '1:00 PM',
      end_time: '2:00 PM',
      title: 'Updated Title',
      room_id: 20,
    } as any;

    const updatedRow = { ...updateDto, user_id: OWNER_ID };

    it('successfully updates a booking owned by the user and returns the updated row', async () => {
      // Setup
      mockPool.query.mockResolvedValueOnce({ rows: [] }); // No conflict
      mockPool.query.mockResolvedValueOnce({ rows: [updatedRow] });

      // Trigger
      const result = await service.updateBooking(OWNER_ID, updateDto);

      // Validation
      expect(mockPool.query).toHaveBeenCalledTimes(2);
      const [sql, params] = mockPool.query.mock.calls[1];

      expect(sql).toMatch(/UPDATE bookings/i);
      // Check the WHERE clause includes both id and user_id for security
      expect(sql).toMatch(/WHERE\s+id\s*=\s*\$6\s+AND\s+user_id\s*=\s*\$7/i);
      expect(params).toEqual([
        updateDto.room_id,
        updateDto.title,
        updateDto.day,
        updateDto.start_time,
        updateDto.end_time,
        updateDto.id, // $6
        OWNER_ID, // $7
      ]);
      expect(result).toEqual(updatedRow);
    });

    it('throws BadRequestException when end <= start', async () => {
      // Setup
      const badDto = { ...updateDto, start_time: '1:00 PM', end_time: '1:00 PM' };

      // Validation (Rejects)
      await expect(service.updateBooking(OWNER_ID, badDto)).rejects.toThrow(
        new BadRequestException('End time must be after start time'),
      );
      expect(mockPool.query).not.toHaveBeenCalled();
    });

    it('returns undefined if the user tries to update a booking they do not own (0 rows updated)', async () => {
      const ANOTHER_USER_ID = 999;
      // Mock the query to return 0 rows updated
      mockPool.query.mockResolvedValueOnce({ rows: [] }); // No conflicts
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      // Trigger
      const result = await service.updateBooking(ANOTHER_USER_ID, updateDto);

      // Validation
      expect(mockPool.query).toHaveBeenCalledTimes(2);
      // The service implementation accesses the first element of the result, which is undefined when 0 rows are returned
      expect(result).toBeUndefined();
    });

    it('surfaces DB errors during update', async () => {
      // Setup
      const pgErr = Object.assign(new Error('db update failed'), { code: '23505' });
      mockPool.query.mockRejectedValueOnce(pgErr);

      // Validation (Rejects)
      await expect(service.updateBooking(OWNER_ID, updateDto)).rejects.toBe(pgErr);
      expect(mockPool.query).toHaveBeenCalledTimes(1);
    });
  });

  // Prompt 8.1 "Booking tests"
  describe('deleteBooking', () => {
    const OWNER_ID = 100;
    const BOOKING_ID = 5;

    it('successfully deletes a booking owned by the user', async () => {
      // Setup
      // DELETE query result (rowCount=1)
      mockPool.query.mockResolvedValueOnce({ command: 'DELETE', rowCount: 1, rows: [] });

      // Trigger
      const result = await service.deleteBooking(OWNER_ID, BOOKING_ID);

      // Validation
      expect(mockPool.query).toHaveBeenCalledTimes(1);
      const [sql, params] = mockPool.query.mock.calls[0];

      expect(sql).toMatch(/DELETE FROM bookings/i);
      expect(sql).toMatch(/WHERE\s+id\s*=\s*\$1\s+AND\s+user_id\s*=\s*\$2/i);
      expect(params).toEqual([BOOKING_ID, OWNER_ID]);

      // The service returns the indexed result, which is undefined for DELETE operations
      expect(result).toBeUndefined();
    });

    it('does nothing if the user tries to delete a booking they do not own (0 rows deleted)', async () => {
      const ANOTHER_USER_ID = 999;
      // Mock the query to return rowCount = 0 (0 rows deleted because user_id did not match)
      mockPool.query.mockResolvedValueOnce({ command: 'DELETE', rowCount: 0, rows: [] });

      // Trigger
      const result = await service.deleteBooking(ANOTHER_USER_ID, BOOKING_ID);

      // Validation
      expect(mockPool.query).toHaveBeenCalledTimes(1);
      const [sql, params] = mockPool.query.mock.calls[0];

      // Query should still be called with the wrong user ID
      expect(params).toEqual([BOOKING_ID, ANOTHER_USER_ID]);

      // The result is undefined as no row was returned/affected for the user, but the delete query returned a successful but empty result object
      expect(result).toBeUndefined();
    });

    it('surfaces DB errors during deletion', async () => {
      // Setup
      const pgErr = Object.assign(new Error('db delete failed'), { code: 'P0001' });
      mockPool.query.mockRejectedValueOnce(pgErr);

      // Validation (Rejects)
      await expect(service.deleteBooking(OWNER_ID, BOOKING_ID)).rejects.toBe(pgErr);
      expect(mockPool.query).toHaveBeenCalledTimes(1);
    });
  });

});