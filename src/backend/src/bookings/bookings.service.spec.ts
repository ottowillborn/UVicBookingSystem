import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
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
        date: '2025-10-02',
        time: '10:00 AM',
        endTime: '5:30 PM',
        title: 'Group Study',
        roomId: 16,
      } as any;

      // expected output from toTimestamp
      const startTs = '2025-10-02 10:00:00';
      const endTs   = '2025-10-02 17:30:00';
      const userId  = 99;

      const returningRow = {
        id: 123,
        room_id: 16,
        user_id: userId,
        title: 'Group Study',
        start_time: new Date('2025-10-02T10:00:00'),
        end_time: new Date('2025-10-02T17:30:00'),
      };

      mockPool.query.mockResolvedValueOnce({ rows: [returningRow] });

      const result = await service.createBooking(dto, userId);

      expect(mockPool.query).toHaveBeenCalledTimes(1);
      const [sql, params] = mockPool.query.mock.calls[0];
      expect(sql).toMatch(/INSERT INTO bookings/i);
      expect(sql).toMatch(/RETURNING/i);
      expect(params).toEqual([16, userId, 'Group Study', startTs, endTs]);
      expect(result).toBe(returningRow);
    });

    it('coerces roomId if passed as a string', async () => {
      const dto = {
        date: '2025-10-02',
        time: '12:00 PM',  // 12 PM stays 12
        endTime: '1:00 PM',
        title: 'Lunch Study',
        roomId: '7',       // <-- string
      } as any;

      const startTs = '2025-10-02 12:00:00';
      const endTs   = '2025-10-02 13:00:00';
      const userId  = 5;

      const returningRow = {
        id: 55,
        room_id: 7,
        user_id: userId,
        title: 'Lunch Study',
        start_time: new Date('2025-10-02T12:00:00'),
        end_time: new Date('2025-10-02T13:00:00'),
      };

      mockPool.query.mockResolvedValueOnce({ rows: [returningRow] });

      const result = await service.createBooking(dto, userId);

      expect(mockPool.query).toHaveBeenCalledTimes(1);
      const [, params] = mockPool.query.mock.calls[0];
      expect(params).toEqual([7, userId, 'Lunch Study', startTs, endTs]); // roomId coerced
      expect(result).toBe(returningRow);
    });

    it('throws BadRequestException when end <= start (equal)', async () => {
      const dto = {
        date: '2025-10-02',
        time: '10:00 AM',
        endTime: '10:00 AM', // equal
        title: 'Bad',
        roomId: 16,
      } as any;

      await expect(service.createBooking(dto, 1)).rejects.toThrow(
        new BadRequestException('endTime must be after time'),
      );
      expect(mockPool.query).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when end <= start (end before start)', async () => {
      const dto = {
        date: '2025-10-02',
        time: '3:00 PM',
        endTime: '2:30 PM', // before
        title: 'Also Bad',
        roomId: 2,
      } as any;

      await expect(service.createBooking(dto, 77)).rejects.toThrow(
        new BadRequestException('endTime must be after time'),
      );
      expect(mockPool.query).not.toHaveBeenCalled();
    });

    it('surfaces DB errors (e.g., unique violation on conflict check later)', async () => {
      const dto = {
        date: '2025-10-02',
        time: '10:00 AM',
        endTime: '11:00 AM',
        title: 'Throws',
        roomId: 3,
      } as any;

      const pgErr = Object.assign(new Error('db insert failed'), { code: '23505' });
      mockPool.query.mockRejectedValueOnce(pgErr);

      await expect(service.createBooking(dto, 12)).rejects.toBe(pgErr);
      expect(mockPool.query).toHaveBeenCalledTimes(1);
    });
  });

});