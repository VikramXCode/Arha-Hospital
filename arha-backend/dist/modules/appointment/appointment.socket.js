"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emitQueueNext = exports.emitQueueUpdate = void 0;
const socket_1 = require("../../lib/socket");
const notifications_1 = require("../../lib/notifications");
const appointment_service_1 = require("./appointment.service");
const emitQueueUpdate = async (doctorId, date) => {
    const queue = await (0, appointment_service_1.getQueueService)(doctorId, date);
    const io = (0, socket_1.getIO)();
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
        if (item.isDelayed) {
            void (0, notifications_1.notifyUser)(item.bookedByPhone, "Your appointment is delayed. Please stay nearby.");
        }
        if (typeof item.queuePosition === "number" && item.queuePosition <= 2) {
            void (0, notifications_1.notifyUser)(item.bookedByPhone, "Your turn is approaching.");
        }
    }
    return queue;
};
exports.emitQueueUpdate = emitQueueUpdate;
const emitQueueNext = async (doctorId, date) => {
    const queue = await (0, exports.emitQueueUpdate)(doctorId, date);
    const io = (0, socket_1.getIO)();
    io.to(doctorId).emit("queue:next", {
        doctorId,
        next: queue[0] ?? null,
    });
};
exports.emitQueueNext = emitQueueNext;
