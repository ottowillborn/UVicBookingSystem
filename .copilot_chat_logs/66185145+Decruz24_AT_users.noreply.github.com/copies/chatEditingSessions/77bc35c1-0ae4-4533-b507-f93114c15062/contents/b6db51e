import { Test, TestingModule } from '@nestjs/testing';
import { ApiService } from './api.service';
import { PG_POOL } from '../db-access/db-access.module';
import type { Pool } from 'pg';

// Create a minimal mock for pg.Pool
function createMockPool() {
  return {
    query: jest.fn(),
  } as unknown as Pick<Pool, 'query'>;
}

describe('ApiService', () => {
  let service: ApiService;
  let mockPool: Pick<Pool, 'query'> & { query: jest.Mock };

  beforeEach(async () => {
    mockPool = createMockPool() as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApiService,
        { provide: PG_POOL, useValue: mockPool },
      ],
    }).compile();

    service = module.get<ApiService>(ApiService);
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateApiKey', () => {
    it('updates and returns the api key from DB', async () => {
      const userId = 'user-1';
      const returnedKey = 'mocked-db-key';
      mockPool.query.mockResolvedValueOnce({ rowCount: 1, rows: [{ api_key: returnedKey }] });

      const result = await service.generateApiKey(userId);

      // returns whatever DB has stored
      expect(result).toEqual({ apiKey: returnedKey });
      // ensure update was attempted
      expect(mockPool.query).toHaveBeenCalledTimes(1);
      const [[sql, params]] = (mockPool.query as jest.Mock).mock.calls;
      expect(sql).toMatch(/update\s+users/i);
      expect(params[1]).toBe(userId);
    });

    it('throws if user not found', async () => {
      const userId = 'missing';
      mockPool.query.mockResolvedValueOnce({ rowCount: 0, rows: [] });

      await expect(service.generateApiKey(userId)).rejects.toThrow('User not found');
    });
  });

  describe('hasApiKey', () => {
    it('returns hasKey=true when api_key not null', async () => {
      mockPool.query.mockResolvedValueOnce({ rowCount: 1, rows: [{ api_key: 'abc' }] });
      await expect(service.hasApiKey('u1')).resolves.toEqual({ hasKey: true });
    });

    it('returns hasKey=false when api_key null', async () => {
      mockPool.query.mockResolvedValueOnce({ rowCount: 1, rows: [{ api_key: null }] });
      await expect(service.hasApiKey('u2')).resolves.toEqual({ hasKey: false });
    });

    it('throws if user not found', async () => {
      mockPool.query.mockResolvedValueOnce({ rowCount: 0, rows: [] });
      await expect(service.hasApiKey('missing')).rejects.toThrow('User not found');
    });
  });

  describe('deleteApiKey', () => {
    it('revokes api key and returns revoked=true', async () => {
      mockPool.query.mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 'u1', api_key: null }] });
      await expect(service.deleteApiKey('u1')).resolves.toEqual({ revoked: true });
    });

    it('throws if user not found', async () => {
      mockPool.query.mockResolvedValueOnce({ rowCount: 0, rows: [] });
      await expect(service.deleteApiKey('missing')).rejects.toThrow('User not found');
    });
  });
});
