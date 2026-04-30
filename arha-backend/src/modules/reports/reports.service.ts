import { AppointmentStatus } from "@prisma/client";
import { prisma } from "../../lib/prisma";

const getDayBounds = (reference = new Date()) => {
  const start = new Date(reference);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return { start, end };
};

export const getDailyReportService = async () => {
  const { start, end } = getDayBounds();

  const appointments = await prisma.appointment.findMany({
    where: {
      date: {
        gte: start,
        lt: end,
      },
    },
    select: {
      status: true,
      isNoShow: true,
      startTime: true,
      arrivalTime: true,
    },
  });

  const completed = appointments.filter((appointment) => appointment.status === AppointmentStatus.COMPLETED).length;
  const cancelled = appointments.filter((appointment) => appointment.status === AppointmentStatus.CANCELLED).length;
  const noShow = appointments.filter((appointment) => appointment.isNoShow).length;

  const waitTimes = appointments
    .filter((appointment) => appointment.startTime && appointment.arrivalTime)
    .map((appointment) => {
      return Math.max(0, Math.round((appointment.arrivalTime!.getTime() - appointment.startTime!.getTime()) / 60000));
    });

  const avgWaitTime = waitTimes.length > 0
    ? Math.round(waitTimes.reduce((sum, value) => sum + value, 0) / waitTimes.length)
    : 0;

  return {
    totalAppointments: appointments.length,
    completed,
    cancelled,
    noShow,
    avgWaitTime,
  };
};