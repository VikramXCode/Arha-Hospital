import { AppointmentStatus, BookingSource, PreferredTime, Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma";

type CreateRequestedAppointmentInput = {
  patientId: string;
  hospitalId: string;
  date: Date;
  preferredTime: PreferredTime;
  description?: string;
  bookedByUserId: string;
  bookedByName?: string;
  bookedByPhone?: string;
  bookingSource: BookingSource;
};

export const findUserById = (id: string) => {
  return prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      phone: true,
      role: true,
    },
  });
};

export const findPatientById = (id: string) => {
  return prisma.patient.findUnique({
    where: { id },
    select: {
      id: true,
      isDeleted: true,
    },
  });
};

export const findHospitalById = (id: string) => {
  return prisma.hospital.findUnique({
    where: { id },
    select: {
      id: true,
    },
  });
};

export const findUserPatientLink = (userId: string, patientId: string) => {
  return prisma.userPatient.findFirst({
    where: {
      userId,
      patientId,
    },
    select: {
      id: true,
    },
  });
};

export const createRequestedAppointment = async (
  input: CreateRequestedAppointmentInput,
  tx?: Prisma.TransactionClient
) => {
  const client = tx ?? prisma;

  return client.appointment.create({
    data: {
      patientId: input.patientId,
      hospitalId: input.hospitalId,
      date: input.date,
      preferredTime: input.preferredTime,
      description: input.description,
      bookingSource: input.bookingSource,
      bookedByUserId: input.bookedByUserId,
      bookedByName: input.bookedByName,
      bookedByPhone: input.bookedByPhone,
    },
  });
};

export const findAppointmentById = (id: string, tx?: Prisma.TransactionClient) => {
  const client = tx ?? prisma;

  return client.appointment.findUnique({
    where: { id },
  });
};

type ConditionalConfirmAppointmentInput = {
  id: string;
  doctorId: string;
  startTime: Date;
};

export const conditionalConfirmAppointment = async (
  input: ConditionalConfirmAppointmentInput,
  tx: Prisma.TransactionClient
) => {
  return tx.appointment.updateMany({
    where: {
      id: input.id,
      status: AppointmentStatus.REQUESTED,
    },
    data: {
      doctorId: input.doctorId,
      startTime: input.startTime,
      status: AppointmentStatus.CONFIRMED,
    },
  });
};

export const updateAppointmentWithVersion = async (
  id: string,
  currentVersion: number,
  updateData: Record<string, any>,
  tx: Prisma.TransactionClient
) => {
  const result = await tx.appointment.updateMany({
    where: {
      id,
      version: currentVersion,
    },
    data: {
      ...updateData,
      version: {
        increment: 1,
      },
    },
  });

  return result;
};
