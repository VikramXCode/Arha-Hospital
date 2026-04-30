import { getIO } from "../../lib/socket";
import { notifyUser } from "../../services/notification.service";
import { getQueueService } from "./appointment.service";

export const emitQueueUpdate = async (doctorId: string, date: string) => {
  const queue = await getQueueService(doctorId, date);
  const io = getIO();

  io.to(doctorId).emit("queue:update", {
    doctorId,
    queue,
  });

  const hasDelayedPatient = queue.some((item) => item.isDelayed);

  if (hasDelayedPatient) {
    io.to(doctorId).emit("queue:alert", {
      type: "DELAY",
      message: "Doctor running late",
      doctorId,
    });
  }

  if (queue.length > 5) {
    io.to(doctorId).emit("queue:alert", {
      type: "LONG_QUEUE",
      message: "Queue is long",
      doctorId,
    });
  }

  for (const item of queue) {
    if (item.isDelayed && item.bookedByPhone) {
      void notifyUser(item.bookedByPhone, "Your appointment is delayed. Please stay nearby.");
    }

    if (typeof item.queuePosition === "number" && item.queuePosition <= 2 && item.bookedByPhone) {
      void notifyUser(item.bookedByPhone, "Your turn is approaching.");
    }
  }

  return queue;
};

export const emitQueueNext = async (doctorId: string, date: string) => {
  const queue = await emitQueueUpdate(doctorId, date);
  const io = getIO();

  io.to(doctorId).emit("queue:next", {
    doctorId,
    next: queue[0] ?? null,
  });
};