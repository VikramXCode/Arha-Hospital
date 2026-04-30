import { verifyOtpService, signupService, loginService } from '../../modules/auth/auth.service';
import { prisma } from '../../lib/prisma';
import bcrypt from 'bcrypt';

// Mock Prisma
jest.mock('../../lib/prisma', () => ({
  prisma: {
    otp: {
      findFirst: jest.fn(),
      update: jest.fn(),
      deleteMany: jest.fn(),
      create: jest.fn(),
    },
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    userPatient: {
      create: jest.fn(),
    },
    auditLog: {
      create: jest.fn(),
    },
  },
}));

// Mock bcrypt
jest.mock('bcrypt');
jest.mock('../../lib/audit');
jest.mock('../../lib/logger');

describe('Auth Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('verifyOtpService', () => {
    test('should verify valid OTP', async () => {
      const mockOtp = {
        id: 'otp-1',
        phone: '1234567890',
        otp: '123456',
        expiresAt: new Date(Date.now() + 60000),
        attempts: 0,
        isVerified: false,
      };

      (prisma.otp.findFirst as jest.Mock).mockResolvedValue(mockOtp);
      (prisma.otp.update as jest.Mock).mockResolvedValue({
        ...mockOtp,
        isVerified: true,
      });

      const result = await verifyOtpService('1234567890', '123456');

      expect(result.success).toBe(true);
      expect(prisma.otp.update).toHaveBeenCalled();
    });

    test('should reject expired OTP', async () => {
      const mockOtp = {
        id: 'otp-1',
        phone: '1234567890',
        otp: '123456',
        expiresAt: new Date(Date.now() - 60000), // Expired
        attempts: 0,
        isVerified: false,
      };

      (prisma.otp.findFirst as jest.Mock).mockResolvedValue(mockOtp);

      await expect(verifyOtpService('1234567890', '123456')).rejects.toThrow('OTP expired');
    });

    test('should reject invalid OTP', async () => {
      const mockOtp = {
        id: 'otp-1',
        phone: '1234567890',
        otp: '123456',
        expiresAt: new Date(Date.now() + 60000),
        attempts: 0,
        isVerified: false,
      };

      (prisma.otp.findFirst as jest.Mock).mockResolvedValue(mockOtp);
      (prisma.otp.update as jest.Mock).mockResolvedValue({
        ...mockOtp,
        attempts: 1,
      });

      await expect(verifyOtpService('1234567890', 'wrong')).rejects.toThrow('Invalid OTP');
    });

    test('should reject too many attempts', async () => {
      const mockOtp = {
        id: 'otp-1',
        phone: '1234567890',
        otp: '123456',
        expiresAt: new Date(Date.now() + 60000),
        attempts: 5,
        isVerified: false,
      };

      (prisma.otp.findFirst as jest.Mock).mockResolvedValue(mockOtp);

      await expect(verifyOtpService('1234567890', 'wrong')).rejects.toThrow(
        'Too many attempts'
      );
    });
  });

  describe('signupService', () => {
    test('should create user with valid data', async () => {
      const mockOtp = {
        id: 'otp-1',
        phone: '1234567890',
        otp: '123456',
        expiresAt: new Date(Date.now() + 60000),
        attempts: 0,
        isVerified: true,
      };

      const mockUser = {
        id: 'user-1',
        name: 'John Doe',
        phone: '1234567890',
        password: 'hashed',
        role: 'PATIENT',
        isBlocked: false,
      };

      (prisma.otp.findFirst as jest.Mock).mockResolvedValue(mockOtp);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed');
      (prisma.user.create as jest.Mock).mockResolvedValue(mockUser);
      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (prisma.otp.deleteMany as jest.Mock).mockResolvedValue({ count: 1 });

      const result = await signupService('1234567890', 'John Doe', 'Test@123');

      expect(result.success).toBe(true);
      expect(prisma.user.create).toHaveBeenCalled();
    });

    test('should reject weak password', async () => {
      const mockOtp = {
        id: 'otp-1',
        phone: '1234567890',
        otp: '123456',
        expiresAt: new Date(Date.now() + 60000),
        attempts: 0,
        isVerified: true,
      };

      (prisma.otp.findFirst as jest.Mock).mockResolvedValue(mockOtp);

      await expect(signupService('1234567890', 'John', 'weak')).rejects.toThrow(
        'Password must be at least 8 characters'
      );
    });
  });

  describe('loginService', () => {
    test('should login with valid credentials', async () => {
      const mockUser = {
        id: 'user-1',
        name: 'John Doe',
        phone: '1234567890',
        password: 'hashed',
        role: 'PATIENT',
        isBlocked: false,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await loginService('1234567890', 'Test@123');

      expect(result.user).toBeDefined();
      expect(result.token).toBeDefined();
    });

    test('should reject invalid password', async () => {
      const mockUser = {
        id: 'user-1',
        name: 'John Doe',
        phone: '1234567890',
        password: 'hashed',
        role: 'PATIENT',
        isBlocked: false,
      };

      (prisma.user.findUnique as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(loginService('1234567890', 'wrong')).rejects.toThrow(
        'Invalid credentials'
      );
    });
  });
});
