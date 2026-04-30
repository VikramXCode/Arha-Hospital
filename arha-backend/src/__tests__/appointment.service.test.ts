import { confirmAppointmentService, getQueueService } from '../../modules/appointment/appointment.service';
import { AppointmentStatus } from '@prisma/client';
import { prisma } from '../../lib/prisma';

jest.mock('../../lib/prisma');
jest.mock('../../lib/audit');
jest.mock('../../lib/logger');
jest.mock('../../services/notification.service');

describe('Appointment Service - Lifecycle', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('confirmAppointmentService', () => {
    test('should confirm appointment with valid data', async () => {
      const mockAppointment = {
        id: 'apt-1',
        patientId: 'pat-1',
        hospitalId: 'hosp-1',
        doctorId: null,
        date: new Date('2026-05-01'),
        startTime: null,
        status: AppointmentStatus.REQUESTED,
        bookedByPhone: '1234567890',
        bookedByUserId: 'user-1',
      };

      const mockTransaction = {
        appointment: {
          findUnique: jest.fn().mockResolvedValue(mockAppointment),
          count: jest.fn().mockResolvedValue(0),
          update: jest.fn().mockResolvedValue({
            ...mockAppointment,
            doctorId: 'doc-1',
            startTime: new Date('2026-05-01T10:00:00Z'),
            status: AppointmentStatus.CONFIRMED,
          }),
        },
        auditLog: {
          create: jest.fn(),
        },
      };

      (prisma.$transaction as jest.Mock).mockImplementation((fn) => fn(mockTransaction));

      const result = await confirmAppointmentService('apt-1', {
        doctorId: 'doc-1',
        startTime: '2026-05-01T10:00:00Z',
      });

      expect(result.status).toBe(AppointmentStatus.CONFIRMED);
      expect(result.doctorId).toBe('doc-1');
    });

    test('should reject if doctor is over capacity', async () => {
      const mockAppointment = {
        id: 'apt-1',
        patientId: 'pat-1',
        hospitalId: 'hosp-1',
        doctorId: null,
        date: new Date('2026-05-01'),
        startTime: null,
        status: AppointmentStatus.REQUESTED,
      };

      const mockTransaction = {
        appointment: {
          findUnique: jest.fn().mockResolvedValue(mockAppointment),
          count: jest.fn().mockResolvedValue(12), // Over hourly limit
        },
      };

      (prisma.$transaction as jest.Mock).mockImplementation((fn) => fn(mockTransaction));

      await expect(
        confirmAppointmentService('apt-1', {
          doctorId: 'doc-1',
          startTime: '2026-05-01T10:00:00Z',
        })
      ).rejects.toThrow('Doctor is over capacity for this hour');
    });

    test('should reject double-booking at same slot', async () => {
      const mockAppointment = {
        id: 'apt-1',
        status: AppointmentStatus.REQUESTED,
      };

      const mockTransaction = {
        appointment: {
          findUnique: jest.fn().mockResolvedValue(mockAppointment),
          count: jest.fn()
            .mockResolvedValueOnce(1) // Double-booking check
            .mockResolvedValueOnce(0), // Hourly check
        },
      };

      (prisma.$transaction as jest.Mock).mockImplementation((fn) => fn(mockTransaction));

      await expect(
        confirmAppointmentService('apt-1', {
          doctorId: 'doc-1',
          startTime: '2026-05-01T10:00:00Z',
        })
      ).rejects.toThrow('Doctor already has an appointment in this time slot');
    });
  });

  describe('Queue Logic', () => {
    test('should calculate queue with priority sorting', async () => {
      const mockAppointments = [
        {
          id: 'apt-1',
          patientId: 'pat-1',
          status: AppointmentStatus.ARRIVED,
          isLate: false,
          isReturnPatient: false,
          startTime: new Date('2026-05-01T10:00:00Z'),
          arrivalTime: new Date('2026-05-01T10:00:00Z'),
          priorityOverride: null,
          bookedByPhone: '1111111111',
        },
        {
          id: 'apt-2',
          patientId: 'pat-2',
          status: AppointmentStatus.ARRIVED,
          isLate: false,
          isReturnPatient: true, // Return patient - higher priority
          startTime: new Date('2026-05-01T10:10:00Z'),
          arrivalTime: new Date('2026-05-01T10:10:00Z'),
          priorityOverride: null,
          bookedByPhone: '2222222222',
        },
      ];

      (prisma.appointment.updateMany as jest.Mock).mockResolvedValue({ count: 0 });
      (prisma.appointment.findMany as jest.Mock).mockResolvedValue(mockAppointments);

      const queue = await getQueueService('doc-1', '2026-05-01');

      // Return patient should be higher priority (index 0)
      expect(queue[0]?.isReturnPatient).toBe(true);
      expect(queue[1]?.isLate).toBe(false);
    });

    test('should auto-mark no-shows', async () => {
      (prisma.appointment.updateMany as jest.Mock).mockResolvedValue({ count: 1 });
      (prisma.appointment.findMany as jest.Mock).mockResolvedValue([]);

      await getQueueService('doc-1', '2026-05-01');

      expect(prisma.appointment.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            status: AppointmentStatus.CONFIRMED,
          }),
          data: { isNoShow: true },
        })
      );
    });

    test('should calculate delay minutes correctly', async () => {
      const now = new Date();
      const pastTime = new Date(now.getTime() - 20 * 60 * 1000); // 20 mins ago

      const mockAppointments = [
        {
          id: 'apt-1',
          patientId: 'pat-1',
          status: AppointmentStatus.ARRIVED,
          isLate: true,
          isReturnPatient: false,
          startTime: pastTime,
          arrivalTime: now,
          priorityOverride: null,
          bookedByPhone: '1111111111',
        },
      ];

      (prisma.appointment.updateMany as jest.Mock).mockResolvedValue({ count: 0 });
      (prisma.appointment.findMany as jest.Mock).mockResolvedValue(mockAppointments);

      const queue = await getQueueService('doc-1', '2026-05-01');

      expect(queue[0]?.isDelayed).toBe(true);
      expect(queue[0]?.delayMinutes).toBeGreaterThan(10);
    });
  });
});
