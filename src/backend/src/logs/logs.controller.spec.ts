import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { LogsController } from './logs.controller';
import * as fs from 'fs/promises';
import * as path from 'path';

// Mock the fs module
jest.mock('fs/promises');

describe('LogsController', () => {
  let controller: LogsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LogsController],
    }).compile();

    controller = module.get<LogsController>(LogsController);
    
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAuditLogs', () => {
    it('should return log content for admin users', async () => {
      // Arrange
      const mockLogContent = 'Log line 1\nLog line 2\nLog line 3';
      const mockRequest = {
        user: {
          permission: 'admin',
          userId: 1,
        },
      };

      (fs.readFile as jest.Mock).mockResolvedValue(mockLogContent);

      // Act
      const result = await controller.getAuditLogs(mockRequest);

      // Assert
      expect(result).toBe(mockLogContent);
      expect(fs.readFile).toHaveBeenCalledWith(
        path.join(process.cwd(), 'logs', 'app.log'),
        'utf-8'
      );
    });

    it('should throw HttpException when user is not admin (staff)', async () => {
      // Arrange
      const mockRequest = {
        user: {
          permission: 'staff',
          userId: 2,
        },
      };

      // Act & Assert
      await expect(controller.getAuditLogs(mockRequest)).rejects.toThrow(
        new HttpException(
          'Forbidden: Only administrators can access logs.',
          HttpStatus.FORBIDDEN
        )
      );

      // Verify readFile was never called
      expect(fs.readFile).not.toHaveBeenCalled();
    });

    it('should throw HttpException when user is not admin (registrar)', async () => {
      // Arrange
      const mockRequest = {
        user: {
          permission: 'registrar',
          userId: 3,
        },
      };

      // Act & Assert
      await expect(controller.getAuditLogs(mockRequest)).rejects.toThrow(
        new HttpException(
          'Forbidden: Only administrators can access logs.',
          HttpStatus.FORBIDDEN
        )
      );

      expect(fs.readFile).not.toHaveBeenCalled();
    });

    it('should throw HttpException when log file does not exist', async () => {
      // Arrange
      const mockRequest = {
        user: {
          permission: 'admin',
          userId: 1,
        },
      };

      (fs.readFile as jest.Mock).mockRejectedValue(
        new Error('ENOENT: no such file or directory')
      );

      // Act & Assert
      await expect(controller.getAuditLogs(mockRequest)).rejects.toThrow(
        new HttpException(
          'Log file not found or cannot be read',
          HttpStatus.NOT_FOUND
        )
      );

      expect(fs.readFile).toHaveBeenCalledWith(
        path.join(process.cwd(), 'logs', 'app.log'),
        'utf-8'
      );
    });

    it('should throw HttpException when log file cannot be read', async () => {
      // Arrange
      const mockRequest = {
        user: {
          permission: 'admin',
          userId: 1,
        },
      };

      (fs.readFile as jest.Mock).mockRejectedValue(
        new Error('EACCES: permission denied')
      );

      // Act & Assert
      await expect(controller.getAuditLogs(mockRequest)).rejects.toThrow(
        new HttpException(
          'Log file not found or cannot be read',
          HttpStatus.NOT_FOUND
        )
      );
    });

    it('should return empty string for empty log file', async () => {
      // Arrange
      const mockRequest = {
        user: {
          permission: 'admin',
          userId: 1,
        },
      };

      (fs.readFile as jest.Mock).mockResolvedValue('');

      // Act
      const result = await controller.getAuditLogs(mockRequest);

      // Assert
      expect(result).toBe('');
      expect(fs.readFile).toHaveBeenCalledTimes(1);
    });

    it('should handle multiline log content correctly', async () => {
      // Arrange
      const mockLogContent = `[2025-10-04 10:00:00] Booking created: ID=1, User=5, Room=101
[2025-10-04 10:15:00] Booking updated: ID=2, User=3, Room=102
[2025-10-04 10:30:00] Booking deleted: ID=1`;

      const mockRequest = {
        user: {
          permission: 'admin',
          userId: 1,
        },
      };

      (fs.readFile as jest.Mock).mockResolvedValue(mockLogContent);

      // Act
      const result = await controller.getAuditLogs(mockRequest);

      // Assert
      expect(result).toBe(mockLogContent);
      expect(result.split('\n')).toHaveLength(3);
    });
  });
});
