import { AppointmentStatus } from "@prisma/client";
import { prisma } from "../../lib/prisma";
import { getIO } from "../../lib/socket";

export const monitorStuckAppointments = async () => {
  const now = new Date();
  const inProgressThreshold = new Date(now.getTime() - 60 * 60 * 1000);
  const onHoldThreshold = new Date(now.getTime() - 2 * 60 * 60 * 1000);

  const stuckInProgress = await prisma.appointment.findMany({
    where: {
      status: AppointmentStatus.IN_PROGRESS,
      updatedAt: {
        lt: inProgressThreshold,
      },
      doctorId: {
        not: null,
      },
    },
  });

  const stuckOnHold = await prisma.appointment.findMany({
    where: {
      status: AppointmentStatus.ON_HOLD,
      updatedAt: {
        lt: onHoldThreshold,
      },
      doctorId: {
        not: null,
      },
    },
  });

  const io = getIO();

  for (const appointment of stuckInProgress) {
    io.to(appointment.doctorId as string).emit("queue:alert", {
      type: "STUCK_IN_PROGRESS",
      message: "Appointment in progress for more than 1 hour",
      doctorId: appointment.doctorId,
      appointmentId: appointment.id,
    });
  }

  for (const appointment of stuckOnHold) {
    io.to(appointment.doctorId as string).emit("queue:alert", {
      type: "STUCK_ON_HOLD",
      message: "Appointment on hold for more than 2 hours",
      doctorId: appointment.doctorId,
      appointmentId: appointment.id,
    });
  }
};