import { AppointmentStatus, BookingSource, PreferredTime } from "@prisma/client";
import { createAuditLog } from "../../lib/audit";
import { logger } from "../../lib/logger";
import { prisma } from "../../lib/prisma";
import { notifyUser } from "../../services/notification.service";
import { Role } from "../../types/role";
import {
  conditionalConfirmAppointment,
  createRequestedAppointment,
  findAppointmentById,
  findHospitalById,
  findPatientById,
  findUserById,
  findUserPatientLink,
  updateAppointmentWithVersion,
} from "./appointment.repository";

const DEFAULT_DOCTOR_PATIENTS_PER_HOUR = 12;
const MAX_QUEUE_SIZE = 30;
const WAIT_TIME_PER_QUEUE_SLOT_MINUTES = 10;
const DELAY_THRESHOLD_MINUTES = 15;

type ConfirmAppointmentInput = {
  doctorId: string;
  startTime: string;
};

type AppointmentViewerRole = Role;

type AppointmentStatusView = {
  status: AppointmentStatus;
  queuePosition: number | null;
  estimatedWaitTime: number;
  isDelayed: boolean;
};

type CreateAppointmentInput = {
  patientId: string;
  hospitalId: string;
  preferredTime: PreferredTime;
  date: string;
  description?: string;
};

type AppointmentCreator = {
  userId: string;
  role: Role;
};

const getAppointmentOrThrow = async (id: string) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
  });

  if (!appointment) {
    throw new Error("Appointment not found");
  }

  return appointment;
};

const toDateOrThrow = (value: string, errorMessage: string) => {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    throw new Error(errorMessage);
  }

  return parsed;
};

const getDayBounds = (reference = new Date()) => {
  const start = new Date(reference);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return { start, end };
};

const getHourBounds = (reference: Date) => {
  const start = new Date(reference);
  start.setMinutes(0, 0, 0);

  const end = new Date(start);
  end.setHours(end.getHours() + 1);

  return { start, end };
};

const getOperationalAppointments = async (doctorId: string, dayStart: Date, dayEnd: Date) => {
  return prisma.appointment.findMany({
    where: {
      doctorId,
      date: {
        gte: dayStart,
        lt: dayEnd,
      },
      isNoShow: false,
      status: {
        in: [
          AppointmentStatus.CONFIRMED,
          AppointmentStatus.ARRIVED,
          AppointmentStatus.IN_PROGRESS,
          AppointmentStatus.ON_HOLD,
          AppointmentStatus.COMPLETED,
        ],
      },
    },
    orderBy: [
      {
        startTime: "asc",
      },
      {
        arrivalTime: "asc",
      },
      {
        createdAt: "asc",
      },
    ],
  });
};

const getQueuePriority = (item: { isLate: boolean; isReturnPatient: boolean }) => {
  if (!item.isLate && !item.isReturnPatient) {
    return 0;
  }

  if (item.isReturnPatient) {
    return 1;
  }

  return 2;
};

export const createAppointmentService = async (
  input: CreateAppointmentInput,
  creator: AppointmentCreator
) => {
  const requestedDate = toDateOrThrow(input.date, "Invalid date");

  if (requestedDate < new Date(Date.now() - 60 * 1000)) {
    throw new Error("Appointment date must be in the future");
  }

  const [creatorUser, patient, hospital] = await Promise.all([
    findUserById(creator.userId),
    findPatientById(input.patientId),
    findHospitalById(input.hospitalId),
  ]);

  if (!creatorUser) {
    throw new Error("Unauthorized");
  }

  if (!patient || patient.isDeleted) {
    throw new Error("Patient not found");
  }

  if (!hospital) {
    throw new Error("Hospital not found");
  }

  if (creator.role === Role.PATIENT) {
    const accessLink = await findUserPatientLink(creator.userId, input.patientId);
    if (!accessLink) {
      throw new Error("Forbidden");
    }
  }

  const bookingSource = creator.role === Role.PATIENT ? BookingSource.WEBSITE : BookingSource.HOSPITAL;

  const created = await prisma.$transaction(async (tx) => {
    const appointment = await createRequestedAppointment(
      {
        patientId: input.patientId,
        hospitalId: input.hospitalId,
        date: requestedDate,
        preferredTime: input.preferredTime,
        description: input.description?.trim() || undefined,
        bookedByUserId: creatorUser.id,
        bookedByName: creatorUser.name ?? undefined,
        bookedByPhone: creatorUser.phone,
        bookingSource,
      },
      tx
    );

    await createAuditLog({
      userId: creatorUser.id,
      action: "appointment_request",
      entity: "APPOINTMENT",
      entityId: appointment.id,
      metadata: {
        patientId: input.patientId,
        hospitalId: input.hospitalId,
        preferredTime: input.preferredTime,
      },
      tx,
    });

    return appointment;
  });

  logger.info(
    {
      appointmentId: created.id,
      patientId: created.patientId,
      bookedByUserId: creatorUser.id,
      bookingSource,
    },
    "Appointment requested"
  );

  return {
    appointmentId: created.id,
    status: created.status,
    patientId: created.patientId,
    hospitalId: created.hospitalId,
    preferredTime: created.preferredTime,
    date: created.date,
  };
};

export const confirmAppointmentService = async (
  id: string,
  input: ConfirmAppointmentInput
) => {
  const startTime = toDateOrThrow(input.startTime, "Invalid start time");

  return prisma.$transaction(async (tx) => {
    const appointment = await findAppointmentById(id, tx);

    if (!appointment) {
      throw new Error("Appointment not found");
    }

    const doctorId = input.doctorId.trim();
    if (!doctorId) {
      throw new Error("Doctor ID is required");
    }

    const { start: dayStart, end: dayEnd } = getDayBounds(startTime);
    const { start: hourStart, end: hourEnd } = getHourBounds(startTime);

    const sameSlotCount = await tx.appointment.count({
      where: {
        doctorId,
        startTime,
        status: {
          in: [
            AppointmentStatus.CONFIRMED,
            AppointmentStatus.ARRIVED,
            AppointmentStatus.IN_PROGRESS,
            AppointmentStatus.ON_HOLD,
          ],
        },
        isNoShow: false,
      },
    });

    if (sameSlotCount > 0) {
      throw new Error("Doctor already has an appointment in this time slot");
    }

    const hourlyLoad = await tx.appointment.count({
      where: {
        doctorId,
        startTime: {
          gte: hourStart,
          lt: hourEnd,
        },
        status: {
          in: [
            AppointmentStatus.CONFIRMED,
            AppointmentStatus.ARRIVED,
            AppointmentStatus.IN_PROGRESS,
            AppointmentStatus.ON_HOLD,
          ],
        },
        isNoShow: false,
      },
    });

    if (hourlyLoad >= DEFAULT_DOCTOR_PATIENTS_PER_HOUR) {
      throw new Error("Doctor is over capacity for this hour");
    }

    const dailyLoad = await tx.appointment.count({
      where: {
        doctorId,
        date: {
          gte: dayStart,
          lt: dayEnd,
        },
        status: {
          in: [
            AppointmentStatus.CONFIRMED,
            AppointmentStatus.ARRIVED,
            AppointmentStatus.IN_PROGRESS,
            AppointmentStatus.ON_HOLD,
          ],
        },
        isNoShow: false,
      },
    });

    if (dailyLoad >= MAX_QUEUE_SIZE) {
      throw new Error("Queue limit reached for this doctor");
    }

    const conditionalUpdate = await conditionalConfirmAppointment(
      {
        id,
        doctorId,
        startTime,
      },
      tx
    );

    if (conditionalUpdate.count === 0) {
      throw new Error("Already confirmed or invalid state");
    }

    const updated = await findAppointmentById(id, tx);

    if (!updated) {
      throw new Error("Appointment not found after confirmation");
    }

    if (updated.version > 2) {
      throw new Error("Optimistic lock conflict: appointment was modified");
    }

    await createAuditLog({
      userId: updated.bookedByUserId ?? undefined,
      action: "appointment_confirm",
      entity: "APPOINTMENT",
      entityId: updated.id,
      metadata: {
        doctorId,
        startTime,
      },
      tx,
    });

    if (updated.bookedByPhone) {
      await notifyUser(updated.bookedByPhone, "Your appointment has been confirmed.");
    }

    logger.info(
      {
        appointmentId: updated.id,
        doctorId: updated.doctorId,
        startTime: updated.startTime,
      },
      "Appointment confirmed"
    );

    return updated;
  });
};

export const markArrivedService = async (id: string) => {
  const appointment = await getAppointmentOrThrow(id);

  const isReturningFromHold = appointment.status === AppointmentStatus.ON_HOLD;
  const isFirstArrival = appointment.status === AppointmentStatus.CONFIRMED;

  if (!isReturningFromHold && !isFirstArrival) {
    throw new Error("Invalid status transition");
  }

  const arrivalTime = new Date();
  const lateThreshold = appointment.startTime
    ? new Date(appointment.startTime.getTime() + 15 * 60 * 1000)
    : null;

  const isLate = lateThreshold ? arrivalTime > lateThreshold : false;

  const updated = await prisma.appointment.update({
    where: { id },
    data: {
      arrivalTime,
      isPresent: true,
      isLate,
      isReturnPatient: isReturningFromHold ? true : appointment.isReturnPatient,
      status: AppointmentStatus.ARRIVED,
    },
  });

  return updated;
};

type QueueItem = {
  appointmentId: string;
  patientId: string;
  bookedByPhone: string | null;
  startTime: Date | null;
  arrivalTime: Date | null;
  isLate: boolean;
  isReturnPatient: boolean;
  priority: number | "ON_TIME" | "RETURN" | "LATE";
  priorityOverride: number | null;
  isDelayed: boolean;
  delayMinutes: number;
  estimatedWaitTime: number;
  queuePosition: number;
};

const getPriority = (item: { isLate: boolean; isReturnPatient: boolean }): QueueItem["priority"] => {
  if (!item.isLate && !item.isReturnPatient) {
    return "ON_TIME";
  }

  if (item.isReturnPatient) {
    return "RETURN";
  }

  return "LATE";
};

const getPriorityWeight = (priority: QueueItem["priority"]) => {
  if (priority === "ON_TIME") {
    return 0;
  }

  if (priority === "RETURN") {
    return 1;
  }

  return 2;
};

export const getQueueService = async (doctorId: string, date: string) => {
  if (!doctorId.trim()) {
    throw new Error("Doctor ID is required");
  }

  const dayStart = toDateOrThrow(date, "Invalid date");
  dayStart.setHours(0, 0, 0, 0);

  const dayEnd = new Date(dayStart);
  dayEnd.setDate(dayEnd.getDate() + 1);

  const now = new Date();
  const noShowThreshold = new Date(now.getTime() - 30 * 60 * 1000);

  await prisma.appointment.updateMany({
    where: {
      doctorId: doctorId.trim(),
      date: {
        gte: dayStart,
        lt: dayEnd,
      },
      status: AppointmentStatus.CONFIRMED,
      isNoShow: false,
      isPresent: false,
      startTime: {
        lt: noShowThreshold,
      },
    },
    data: {
      isNoShow: true,
    },
  });

  const appointments = await prisma.appointment.findMany({
    where: {
      doctorId: doctorId.trim(),
      date: {
        gte: dayStart,
        lt: dayEnd,
      },
      status: AppointmentStatus.ARRIVED,
      isNoShow: false,
    },
    orderBy: {
      arrivalTime: "asc",
    },
  });

  const queue = appointments
    .filter((item) => item.status !== AppointmentStatus.ON_HOLD)
    .map<QueueItem>((item) => ({
      appointmentId: item.id,
      patientId: item.patientId,
      bookedByPhone: item.bookedByPhone,
      startTime: item.startTime,
      arrivalTime: item.arrivalTime,
      isLate: item.isLate,
      isReturnPatient: item.isReturnPatient,
      priority: item.priorityOverride ?? getPriority(item),
      priorityOverride: item.priorityOverride,
      delayMinutes: item.startTime
        ? Math.max(0, Math.floor((now.getTime() - item.startTime.getTime()) / 60000))
        : 0,
      isDelayed: item.startTime
        ? Math.max(0, Math.floor((now.getTime() - item.startTime.getTime()) / 60000)) > 10
        : false,
      estimatedWaitTime: 0,
      queuePosition: 0,
    }))
    .sort((left, right) => {
      const leftOverride = left.priorityOverride ?? Number.POSITIVE_INFINITY;
      const rightOverride = right.priorityOverride ?? Number.POSITIVE_INFINITY;

      if (leftOverride !== rightOverride) {
        return leftOverride - rightOverride;
      }

      const priorityDiff = getPriorityWeight(left.priority) - getPriorityWeight(right.priority);

      if (priorityDiff !== 0) {
        return priorityDiff;
      }

      if (!left.arrivalTime && !right.arrivalTime) {
        return 0;
      }

      if (!left.arrivalTime) {
        return 1;
      }

      if (!right.arrivalTime) {
        return -1;
      }

      return left.arrivalTime.getTime() - right.arrivalTime.getTime();
    })
    .map((item, index) => ({
      ...item,
      queuePosition: index + 1,
      estimatedWaitTime: index * 10,
    }));

  return queue;
};

export const setPriorityOverrideService = async (id: string, priority: number | null) => {
  return prisma.$transaction(async (tx) => {
    const appointment = await tx.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new Error("Appointment not found");
    }

    if (priority !== null) {
      if (!Number.isInteger(priority)) {
        throw new Error("Priority must be an integer or null");
      }

      if (priority < 0) {
        throw new Error("Priority must be greater than or equal to 0");
      }
    }

    const updated = await tx.appointment.update({
      where: { id },
      data: {
        priorityOverride: priority,
      },
    });

    await createAuditLog({
      userId: updated.bookedByUserId ?? undefined,
      action: "priority_override",
      entity: "APPOINTMENT",
      entityId: updated.id,
      metadata: { priority },
      tx,
    });

    logger.info({ appointmentId: updated.id, priority }, "Appointment priority updated");

    return updated;
  });
};

export const startConsultationService = async (id: string) => {
  return prisma.$transaction(async (tx) => {
    const appointment = await tx.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new Error("Appointment not found");
    }

    if (appointment.status === AppointmentStatus.IN_PROGRESS) {
      throw new Error("Appointment already started");
    }

    if (appointment.status !== AppointmentStatus.ARRIVED) {
      throw new Error("Invalid status transition");
    }

    const updated = await tx.appointment.update({
      where: { id },
      data: {
        status: AppointmentStatus.IN_PROGRESS,
      },
    });

    await createAuditLog({
      userId: updated.bookedByUserId ?? undefined,
      action: "appointment_start",
      entity: "APPOINTMENT",
      entityId: updated.id,
      tx,
    });

    logger.info({ appointmentId: updated.id }, "Appointment moved to IN_PROGRESS");

    return updated;
  });
};

export const holdConsultationService = async (id: string) => {
  return prisma.$transaction(async (tx) => {
    const appointment = await tx.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new Error("Appointment not found");
    }

    if (appointment.status === AppointmentStatus.ON_HOLD) {
      throw new Error("Appointment already on hold");
    }

    if (appointment.status !== AppointmentStatus.IN_PROGRESS) {
      throw new Error("Invalid status transition");
    }

    const updated = await tx.appointment.update({
      where: { id },
      data: {
        status: AppointmentStatus.ON_HOLD,
        isPresent: false,
      },
    });

    await createAuditLog({
      userId: updated.bookedByUserId ?? undefined,
      action: "appointment_hold",
      entity: "APPOINTMENT",
      entityId: updated.id,
      tx,
    });

    logger.info({ appointmentId: updated.id }, "Appointment moved to ON_HOLD");

    return updated;
  });
};

export const markReportReadyService = async (id: string) => {
  await getAppointmentOrThrow(id);

  return prisma.appointment.update({
    where: { id },
    data: {
      isReportReady: true,
    },
  });
};

export const resumeConsultationService = async (id: string) => {
  return prisma.$transaction(async (tx) => {
    const appointment = await tx.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new Error("Appointment not found");
    }

    if (appointment.status === AppointmentStatus.IN_PROGRESS) {
      throw new Error("Appointment already in progress");
    }

    if (appointment.status !== AppointmentStatus.ARRIVED || !appointment.isReturnPatient) {
      throw new Error("Invalid status transition");
    }

    const updated = await tx.appointment.update({
      where: { id },
      data: {
        status: AppointmentStatus.IN_PROGRESS,
      },
    });

    await createAuditLog({
      userId: updated.bookedByUserId ?? undefined,
      action: "appointment_resume",
      entity: "APPOINTMENT",
      entityId: updated.id,
      tx,
    });

    logger.info({ appointmentId: updated.id }, "Appointment resumed to IN_PROGRESS");

    return updated;
  });
};

export const completeConsultationService = async (id: string) => {
  return prisma.$transaction(async (tx) => {
    const appointment = await tx.appointment.findUnique({
      where: { id },
    });

    if (!appointment) {
      throw new Error("Appointment not found");
    }

    if (appointment.status === AppointmentStatus.COMPLETED) {
      throw new Error("Appointment already completed");
    }

    if (appointment.status !== AppointmentStatus.IN_PROGRESS) {
      throw new Error("Invalid status transition");
    }

    const updated = await tx.appointment.update({
      where: { id },
      data: {
        status: AppointmentStatus.COMPLETED,
      },
    });

    await createAuditLog({
      userId: updated.bookedByUserId ?? undefined,
      action: "appointment_complete",
      entity: "APPOINTMENT",
      entityId: updated.id,
      tx,
    });

    logger.info({ appointmentId: updated.id }, "Appointment completed");

    return updated;
  });
};

export const getAppointmentStatusService = async (id: string, viewer: { userId: string; role: AppointmentViewerRole }) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id },
  });

  if (!appointment) {
    throw new Error("Appointment not found");
  }

  if (viewer.role === Role.PATIENT) {
    const ownsAppointment = await prisma.userPatient.findFirst({
      where: {
        userId: viewer.userId,
        patientId: appointment.patientId,
      },
    });

    if (!ownsAppointment) {
      throw new Error("Forbidden");
    }
  }

  if (!appointment.doctorId || !appointment.startTime) {
    return {
      status: appointment.status,
      queuePosition: null,
      estimatedWaitTime: 0,
      isDelayed: false,
    } satisfies AppointmentStatusView;
  }

  const { start: dayStart, end: dayEnd } = getDayBounds(appointment.date);
  const operationalAppointments = await getOperationalAppointments(appointment.doctorId, dayStart, dayEnd);
  const queuePosition = operationalAppointments.findIndex((item) => item.id === appointment.id);
  const now = new Date();
  const delayMinutes = Math.max(0, Math.floor((now.getTime() - appointment.startTime.getTime()) / 60000));
  const isDelayed = delayMinutes > DELAY_THRESHOLD_MINUTES || appointment.status === AppointmentStatus.ON_HOLD;

  return {
    status: appointment.status,
    queuePosition: queuePosition >= 0 ? queuePosition + 1 : null,
    estimatedWaitTime: queuePosition >= 0 ? queuePosition * WAIT_TIME_PER_QUEUE_SLOT_MINUTES : 0,
    isDelayed,
  } satisfies AppointmentStatusView;
};

export const getDoctorSummaryService = async (doctorId: string) => {
  const { start, end } = getDayBounds();
  const appointments = await prisma.appointment.findMany({
    where: {
      doctorId: doctorId.trim(),
      date: {
        gte: start,
        lt: end,
      },
      isNoShow: false,
      status: {
        in: [
          AppointmentStatus.CONFIRMED,
          AppointmentStatus.ARRIVED,
          AppointmentStatus.IN_PROGRESS,
          AppointmentStatus.ON_HOLD,
          AppointmentStatus.COMPLETED,
        ],
      },
    },
    select: {
      patientId: true,
      status: true,
      startTime: true,
      arrivalTime: true,
    },
  });

  const totalPatients = new Set(appointments.map((appointment) => appointment.patientId)).size;
  const waiting = appointments.filter(
    (appointment) =>
      appointment.status === AppointmentStatus.CONFIRMED ||
      appointment.status === AppointmentStatus.ARRIVED ||
      appointment.status === AppointmentStatus.ON_HOLD
  ).length;
  const inProgress = appointments.filter((appointment) => appointment.status === AppointmentStatus.IN_PROGRESS).length;
  const completed = appointments.filter((appointment) => appointment.status === AppointmentStatus.COMPLETED).length;
  const delayed = appointments.filter((appointment) => {
    if (!appointment.startTime) {
      return false;
    }

    const minutesLate = Math.floor((Date.now() - appointment.startTime.getTime()) / 60000);
    return minutesLate > DELAY_THRESHOLD_MINUTES && appointment.status !== AppointmentStatus.COMPLETED;
  }).length;

  return {
    totalPatients,
    waiting,
    inProgress,
    completed,
    delayed,
  };
};