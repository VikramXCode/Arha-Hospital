import { prisma } from "../../lib/prisma";

export const getSummary = async () => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const totalTokens = await prisma.appointment.count({ where: { date: { gte: todayStart, lte: todayEnd } } });
  const waiting = await prisma.appointment.count({ where: { date: { gte: todayStart, lte: todayEnd }, status: "REQUESTED" } });
  const inProgress = await prisma.appointment.count({ where: { date: { gte: todayStart, lte: todayEnd }, status: "IN_PROGRESS" } });
  const completed = await prisma.appointment.count({ where: { date: { gte: todayStart, lte: todayEnd }, status: "COMPLETED" } });

  return { totalTokens, waiting, inProgress, completed };
};

export const listPendingTokens = async (limit = 50) => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  const appts = await prisma.appointment.findMany({
    where: { date: { gte: todayStart, lte: todayEnd }, status: "REQUESTED" },
    include: { patient: true },
    orderBy: { createdAt: "asc" },
    take: limit,
  });

  return appts.map((a) => ({
    id: a.id,
    patientName: a.patient?.name || a.bookedByName || "Unknown",
    bookedByPhone: a.bookedByPhone,
    date: a.date,
    description: a.description,
    status: a.status,
  }));
};

export const approveToken = async (id: string) => {
  const updated = await prisma.appointment.updateMany({ where: { id }, data: { status: "CONFIRMED" } });
  return updated.count > 0;
};
