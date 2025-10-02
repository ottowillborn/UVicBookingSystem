import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

// 1. Mock the bcrypt module to control hashing and comparison results
jest.mock('bcrypt', () => ({
  hash: jest.fn().mockResolvedValue('hashedPassword123'),
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  // Mock implementation for the dependencies
  const mockUsersService = {
    create: jest.fn(),
    findByEmail: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mockedAccessToken'),
  };

  const mockUser = {
    id: 1,
    user_email: 'test@example.com',
    user_permission: 'admin',
    password: 'hashedPassword123',
  };

  beforeEach(async () => {
    // Reset all mocks before each test
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        //Provide mocked versions of the dependencies
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // TEST SUITE for register()
  describe('register', () => {
    it('should hash the password and create the user', async () => {
      // Setup the mock to return the user after creation
      (usersService.create as jest.Mock).mockResolvedValue(mockUser);

      const result = await service.register(
        mockUser.user_email,
        'plainPassword',
        mockUser.user_permission,
      );

      //Assert that bcrypt.hash was called with the correct password
      expect(bcrypt.hash).toHaveBeenCalledWith('plainPassword', 10);

      //Assert that usersService.create was called with the hashed password
      expect(usersService.create).toHaveBeenCalledWith({
        user_email: mockUser.user_email,
        user_permission: mockUser.user_permission,
        password: 'hashedPassword123', // Expect the mocked hashed value
      });

      //Assert that the function returns the created user object
      expect(result).toEqual(mockUser);
    });
  });

  // TEST SUITE for validateUser()
  describe('validateUser', () => {
    const plainPassword = 'validPassword';

    it('should return the user if credentials are valid', async () => {
      // Setup
      (usersService.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true); // Mock successful password comparison

      const result = await service.validateUser(
        mockUser.user_email,
        plainPassword,
      );

      // Assertions
      expect(usersService.findByEmail).toHaveBeenCalledWith(mockUser.user_email);
      expect(bcrypt.compare).toHaveBeenCalledWith(
        plainPassword,
        mockUser.password,
      );
      expect(result).toEqual(mockUser);
    });

    it('should return null if user is not found', async () => {
      // Setup: user is null
      (usersService.findByEmail as jest.Mock).mockResolvedValue(null);

      const result = await service.validateUser(
        'nonexistent@example.com',
        plainPassword,
      );

      // Assertions
      expect(usersService.findByEmail).toHaveBeenCalled();
      // bcrypt.compare should NOT be called if the user is not found
      expect(bcrypt.compare).not.toHaveBeenCalled();
      expect(result).toBeNull();
    });

    it('should return null if password comparison fails', async () => {
      // Setup: user is found, but password comparison is false
      (usersService.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      // Mock failed password comparison
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await service.validateUser(
        mockUser.user_email,
        'wrongPassword',
      );

      // Assertions
      expect(usersService.findByEmail).toHaveBeenCalled();
      expect(bcrypt.compare).toHaveBeenCalled();
      expect(result).toBeNull();
    });
  });

  // TEST SUITE for login()
  describe('login', () => {
    it('should generate a JWT access token with the correct payload', async () => {
      // The user object passed to login typically comes from validateUser
      const userToLogin = {
        id: mockUser.id,
        user_email: mockUser.user_email,
        user_permission: mockUser.user_permission,
      };

      const result = await service.login(userToLogin);

      const expectedPayload = {
        email: userToLogin.user_email,
        sub: userToLogin.id,
        permission: userToLogin.user_permission,
      };

      //Check that jwtService.sign was called with the correct payload
      expect(jwtService.sign).toHaveBeenCalledWith(expectedPayload);

      //Check that the return structure is correct
      expect(result).toEqual({
        access_token: 'mockedAccessToken',
      });
    });
  });
});