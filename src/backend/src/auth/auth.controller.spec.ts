import { Test, TestingModule } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService; // Variable to hold the mocked service

  // Mock data for testing
  const mockUser = {
    id: 1,
    user_email: 'test@example.com',
    user_permission: 'user',
  };
  const mockTokenResponse = {
    access_token: 'mockedJwtToken123',
  };

  // 1. Mock implementation for the AuthService methods
  const mockAuthService = {
    register: jest.fn(),
    validateUser: jest.fn(),
    login: jest.fn(),
  };

  beforeEach(async () => {
    // Reset all mock calls before each test
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        // 2. Provide the mock implementation instead of the actual AuthService
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // TEST SUITE for register()
  describe('register', () => {
    const registerBody = {
      user_email: 'new@user.com',
      password: 'password123',
      user_permission: 'guest',
    };

    it('should call authService.register with body and return its result', async () => {
      // Setup the mock's return value for a successful registration
      (authService.register as jest.Mock).mockResolvedValue(mockUser);

      const result = await controller.register(registerBody);

      // Assert that the service was called correctly
      expect(authService.register).toHaveBeenCalledWith(
        registerBody.user_email,
        registerBody.password,
        registerBody.user_permission,
      );
      
      // Assert that the controller returns the service's result
      expect(result).toEqual(mockUser);
    });
  });

  // TEST SUITE for login()
  describe('login', () => {
    const loginBody = {
      user_email: mockUser.user_email,
      password: 'validPassword',
    };

    it('should successfully validate and log in the user, returning the token', async () => {
      // Setup successful validation and login
      (authService.validateUser as jest.Mock).mockResolvedValue(mockUser);
      (authService.login as jest.Mock).mockResolvedValue(mockTokenResponse);

      const result = await controller.login(loginBody);

      // Assert that validateUser was called with credentials
      expect(authService.validateUser).toHaveBeenCalledWith(
        loginBody.user_email,
        loginBody.password,
      );

      // Assert that login was called with the returned user object
      expect(authService.login).toHaveBeenCalledWith(mockUser);

      // Assert that the controller returns the token
      expect(result).toEqual(mockTokenResponse);
    });

    it('should throw UnauthorizedException if validation fails', async () => {
      // Setup failed validation
      (authService.validateUser as jest.Mock).mockResolvedValue(null);

      // Assert that calling login throws an UnauthorizedException
      await expect(controller.login(loginBody)).rejects.toThrow(
        UnauthorizedException,
      );

      // Assert that login service method was NOT called after validation failure
      expect(authService.login).not.toHaveBeenCalled();
    });
  });
});
