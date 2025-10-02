import { Test, TestingModule } from '@nestjs/testing';
import { RoomsService, Room } from './rooms.service';
import { PG_POOL } from '../db-access/db-access.module';

describe('RoomsService', () => {
  let service: RoomsService;

  let mockPool = { query: jest.fn() };

  beforeEach(async () => {

    mockPool = { query: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoomsService,
        { provide: PG_POOL, useValue: mockPool },
      ],
    }).compile();

    service = module.get<RoomsService>(RoomsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('returns the rooms from the DB in order', async () => {
      const rows: Room[] = [
        { id: 2, name: 'Room 102', type: 'study', capacity: 4, building: 'B', url: null },
        { id: 1, name: 'Room 101', type: 'study', capacity: 6, building: 'C', url: 'http://example.com/101' },
      ];
      mockPool.query.mockResolvedValueOnce({ rows });

      const result = await service.findAll();

      expect(mockPool.query).toHaveBeenCalledTimes(1);
      const [sql] = mockPool.query.mock.calls[0];
      expect(sql).toMatch(/SELECT\s+id,\s*name,\s*type,\s*capacity,\s*building,\s*url\s+FROM\s+rooms/i);
      expect(sql).toMatch(/ORDER BY\s+building\s+ASC/i);

      expect(result).toEqual(rows);
    });

    it('returns an empty array when no rooms exist', async () => {
      mockPool.query.mockResolvedValueOnce({ rows: [] });

      const result = await service.findAll();

      expect(mockPool.query).toHaveBeenCalledTimes(1);
      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(0);
    });

    it('propagates DB errors', async () => {
      const err = new Error('db down');
      mockPool.query.mockRejectedValueOnce(err);

      await expect(service.findAll()).rejects.toBe(err);
      expect(mockPool.query).toHaveBeenCalledTimes(1);
    });
  });
});
