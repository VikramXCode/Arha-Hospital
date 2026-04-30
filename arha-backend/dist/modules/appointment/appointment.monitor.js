"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.monitorStuckAppointments = void 0;
const client_1 = require("@prisma/client");
const prisma_1 = require("../../lib/prisma");
const socket_1 = require("../../lib/socket");
const monitorStuckAppointments = async () => {
    const now = new Date();
    const inProgressThreshold = new Date(now.getTime() - 60 * 60 * 1000);
    const onHoldThreshold = new Date(now.getTime() - 2 * 60 * 60 * 1000);
    const stuckInProgress = await prisma_1.prisma.appointment.findMany({
        where: {
            status: client_1.AppointmentStatus.IN_PROGRESS,
            updatedAt: {
                lt: inProgressThreshold,
            },
            doctorId: {
                not: null,
            },
        },
    });
    const stuckOnHold = await prisma_1.prisma.appointment.findMany({
        where: {
            status: client_1.AppointmentStatus.ON_HOLD,
            updatedAt: {
                lt: onHoldThreshold,
            },
            doctorId: {
                not: null,
            },
        },
    });
    const io = (0, socket_1.getIO)();
    for (const appointment of stuckInProgress) {
        io.to(appointment.doctorId).emit("queue:alert", {
            type: "STUCK_IN_PROGRESS",
            message: "Appointment in progress for more than 1 hour",
            doctorId: appointment.doctorId,
            appointmentId: appointment.id,
        });
    }
    for (const appointment of stuckOnHold) {
        io.to(appointment.doctorId).emit("queue:alert", {
            type: "STUCK_ON_HOLD",
            message: "Appointment on hold for more than 2 hours",
            doctorId: appointment.doctorId,
            appointmentId: appointment.id,
        });
    }
};
exports.monitorStuckAppointments = monitorStuckAppointments;
