import { Test, TestingModule } from '@nestjs/testing';
import { RoomsController } from './rooms.controller';
import { RoomsService } from './rooms.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { HttpException, HttpStatus } from '@nestjs/common';

describe('RoomsController', () => {
  let controller: RoomsController;

  const mockRoomsService = {
    findAll: jest.fn(),
  };

  const makeReq = (
    userId: Number,
    permission: 'staff' | 'registrar' | 'admin' = 'staff',
    email: string
  ) => ({user: { userId, permission, email } }) as any;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoomsController],
      providers: [
        { provide: RoomsService, useValue: mockRoomsService }
      ],
    }).overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<RoomsController>(RoomsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('GET /Rooms (list)', () => {
    it('returns all rooms if user is logged in', async () => {
      const rows = [
        {
          id: 1, 
          name: "New Room", 
          type: "classroom", 
          capacity: 20, 
          building: "building 1", 
          url: "http://classroom.com"
        }
      ];
      
      mockRoomsService.findAll.mockResolvedValue(rows);

      const result = await controller.list();

      expect(mockRoomsService.findAll).toHaveBeenCalledTimes(1);
      expect(result).toBe(rows);
    });
  });
});