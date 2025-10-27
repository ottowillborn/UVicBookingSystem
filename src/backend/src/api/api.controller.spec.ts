import { Test, TestingModule } from '@nestjs/testing';
import { ApiController } from './api.controller';
import { ApiService } from './api.service';

// Mock the JwtAuthGuard module import so the path alias 'src/*' doesn't break unit tests
jest.mock('src/auth/jwt-auth.guard', () => ({ JwtAuthGuard: class {} }), { virtual: true });

describe('ApiController', () => {
  let controller: ApiController;
  const mockApiService = {
    generateApiKey: jest.fn(),
    hasApiKey: jest.fn(),
    deleteApiKey: jest.fn(),
  } as unknown as ApiService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ApiController],
      providers: [
        { provide: ApiService, useValue: mockApiService },
      ],
    }).compile();

    controller = module.get<ApiController>(ApiController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('endpoints', () => {
    const req = (userId: string) => ({ user: { userId } }) as any;

    beforeEach(() => {
      jest.resetAllMocks();
    });

    it('generateApiKey calls service and returns result', async () => {
      (mockApiService.generateApiKey as jest.Mock).mockResolvedValueOnce({ apiKey: 'k' });
      const result = await controller.generateApiKey(req('u1'));
      expect(mockApiService.generateApiKey as jest.Mock).toHaveBeenCalledWith('u1');
      expect(result).toEqual({ apiKey: 'k' });
    });

    it('hasApiKey calls service and returns result', async () => {
      (mockApiService.hasApiKey as jest.Mock).mockResolvedValueOnce({ hasKey: true });
      const result = await controller.hasApiKey(req('u2'));
      expect(mockApiService.hasApiKey as jest.Mock).toHaveBeenCalledWith('u2');
      expect(result).toEqual({ hasKey: true });
    });

    it('revokeApiKey calls service and returns result', async () => {
      (mockApiService.deleteApiKey as jest.Mock).mockResolvedValueOnce({ revoked: true });
      const result = await controller.revokeApiKey(req('u3'));
      expect(mockApiService.deleteApiKey as jest.Mock).toHaveBeenCalledWith('u3');
      expect(result).toEqual({ revoked: true });
    });
  });
});
