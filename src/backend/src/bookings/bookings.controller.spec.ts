import { Test, TestingModule } from '@nestjs/testing';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { HttpException, HttpStatus } from '@nestjs/common';
import type { DtoBooking } from '../data/booking.dto';

describe('BookingsController', () => {
  let controller: BookingsController;

  const mockBookingsService = {
    findDate: jest.fn(),
    findAll: jest.fn(),
    createBooking: jest.fn(),
  };

  // helper: fake req with user injected by JwtAuthGuard
  const makeReq = (
    userId: number,
    permission: 'staff' | 'registrar' | 'admin' = 'staff',
    email: string
  ) => ({ user: { userId, permission, email } }) as any;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookingsController],
      providers: [
        { provide: BookingsService, useValue: mockBookingsService },
      ],
    })
      // don’t let the real guard block unit tests
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<BookingsController>(BookingsController);
  });

  describe('GET /bookings (list)', () => {
    const date = '2025-10-02';

    it('for STAFF: calls findDate with includeMasked=false', async () => {
      const req = makeReq(42, 'staff', "staff@user.ca");
      mockBookingsService.findDate.mockResolvedValueOnce([]);

      await controller.list(req, date);

      expect(mockBookingsService.findDate).toHaveBeenCalledTimes(1);
      // includeMasked should be false for staff
      expect(mockBookingsService.findDate).toHaveBeenCalledWith(date, false, 42);
    });

    it('for REGISTRAR: calls findDate with includeMasked=true', async () => {
      const req = makeReq(7, 'registrar', "reg@user.ca");
      mockBookingsService.findDate.mockResolvedValueOnce([]);

      await controller.list(req, date);

      expect(mockBookingsService.findDate).toHaveBeenCalledTimes(1);
      expect(mockBookingsService.findDate).toHaveBeenCalledWith(date, true, 7);
    });

    it('for ADMIN: calls findDate with includeMasked=true', async () => {
      const req = makeReq(99, 'admin', "admin@user.ca");
      mockBookingsService.findDate.mockResolvedValueOnce([]);

      await controller.list(req, date);

      expect(mockBookingsService.findDate).toHaveBeenCalledTimes(1);
      expect(mockBookingsService.findDate).toHaveBeenCalledWith(date, true, 99);
    });
  });

  describe('GET /bookings/all (listAll)', () => {
    it('allows admin and returns service result', async () => {
      const req = makeReq(1, 'admin', "admin@user.ca");
      const rows = [{ id: 1 }];

      mockBookingsService.findAll.mockResolvedValueOnce(rows as any);

      const result = await controller.listAll(req);

      expect(mockBookingsService.findAll).toHaveBeenCalledTimes(1);
      expect(result).toBe(rows);
    });

    it('throws 403 for non-admin', async () => {
      const req = makeReq(1, 'staff', "staff@user.ca");

      await expect(controller.listAll(req)).rejects.toEqual(
        new HttpException(
          'Forbidden: Only administrators can access all bookings.',
          HttpStatus.FORBIDDEN,
        ),
      );
      expect(mockBookingsService.findAll).not.toHaveBeenCalled();
    });
  });

  describe('POST /bookings (createBooking)', () => {
    it('forwards dto to service and returns created row', async () => {
      const req = makeReq(55, 'staff', "staff@user.ca");
      const dto: DtoBooking = {
        day: '2025-10-02',
        start_time: '10:00 AM',
        end_time: '5:30 PM',
        title: 'Group Study',
        room_id: 16 as any, // adjust if your DTO enforces number
      } as any;

      const createdRow = {
        id: 123,
        room_id: 16,
        user_id: 55,
        title: 'Group Study',
        day: '2025-10-02',
        start_time: '10:00:00',
        end_time: '17:30:00',
      };

      mockBookingsService.createBooking.mockResolvedValueOnce(createdRow as any);

      const result = await controller.createBooking(req, dto);

      expect(mockBookingsService.createBooking).toHaveBeenCalledTimes(1);
      expect(mockBookingsService.createBooking).toHaveBeenCalledWith(55, dto);
      expect(result).toBe(createdRow);
    });
  });
});
