"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDoctorSummaryService = exports.getAppointmentStatusService = exports.completeConsultationService = exports.resumeConsultationService = exports.markReportReadyService = exports.holdConsultationService = exports.startConsultationService = exports.setPriorityOverrideService = exports.getQueueService = exports.markArrivedService = exports.confirmAppointmentService = void 0;
const client_1 = require("@prisma/client");
const audit_1 = require("../../lib/audit");
const logger_1 = require("../../lib/logger");
const notifications_1 = require("../../lib/notifications");
const prisma_1 = require("../../lib/prisma");
const role_1 = require("../../types/role");
const DEFAULT_DOCTOR_PATIENTS_PER_HOUR = 12;
const MAX_QUEUE_SIZE = 30;
const WAIT_TIME_PER_QUEUE_SLOT_MINUTES = 10;
const DELAY_THRESHOLD_MINUTES = 15;
const getAppointmentOrThrow = async (id) => {
    const appointment = await prisma_1.prisma.appointment.findUnique({
        where: { id },
    });
    if (!appointment) {
        throw new Error("Appointment not found");
    }
    return appointment;
};
const toDateOrThrow = (value, errorMessage) => {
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
const getHourBounds = (reference) => {
    const start = new Date(reference);
    start.setMinutes(0, 0, 0);
    const end = new Date(start);
    end.setHours(end.getHours() + 1);
    return { start, end };
};
const getOperationalAppointments = async (doctorId, dayStart, dayEnd) => {
    return prisma_1.prisma.appointment.findMany({
        where: {
            doctorId,
            date: {
                gte: dayStart,
                lt: dayEnd,
            },
            isNoShow: false,
            status: {
                in: [
                    client_1.AppointmentStatus.CONFIRMED,
                    client_1.AppointmentStatus.ARRIVED,
                    client_1.AppointmentStatus.IN_PROGRESS,
                    client_1.AppointmentStatus.ON_HOLD,
                    client_1.AppointmentStatus.COMPLETED,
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
const getQueuePriority = (item) => {
    if (!item.isLate && !item.isReturnPatient) {
        return 0;
    }
    if (item.isReturnPatient) {
        return 1;
    }
    return 2;
};
const confirmAppointmentService = async (id, input) => {
    const startTime = toDateOrThrow(input.startTime, "Invalid start time");
    return prisma_1.prisma.$transaction(async (tx) => {
        const appointment = await tx.appointment.findUnique({
            where: { id },
        });
        if (!appointment) {
            throw new Error("Appointment not found");
        }
        if (appointment.status !== client_1.AppointmentStatus.REQUESTED) {
            throw new Error("Invalid status transition");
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
                        client_1.AppointmentStatus.CONFIRMED,
                        client_1.AppointmentStatus.ARRIVED,
                        client_1.AppointmentStatus.IN_PROGRESS,
                        client_1.AppointmentStatus.ON_HOLD,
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
                        client_1.AppointmentStatus.CONFIRMED,
                        client_1.AppointmentStatus.ARRIVED,
                        client_1.AppointmentStatus.IN_PROGRESS,
                        client_1.AppointmentStatus.ON_HOLD,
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
                        client_1.AppointmentStatus.CONFIRMED,
                        client_1.AppointmentStatus.ARRIVED,
                        client_1.AppointmentStatus.IN_PROGRESS,
                        client_1.AppointmentStatus.ON_HOLD,
                    ],
                },
                isNoShow: false,
            },
        });
        if (dailyLoad >= MAX_QUEUE_SIZE) {
            throw new Error("Queue limit reached for this doctor");
        }
        const updated = await tx.appointment.update({
            where: { id },
            data: {
                doctorId,
                startTime,
                status: client_1.AppointmentStatus.CONFIRMED,
            },
        });
        await (0, audit_1.createAuditLog)({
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
        await (0, notifications_1.notifyUser)(updated.bookedByPhone, "Your appointment has been confirmed.");
        logger_1.logger.info({
            appointmentId: updated.id,
            doctorId: updated.doctorId,
            startTime: updated.startTime,
        }, "Appointment confirmed");
        return updated;
    });
};
exports.confirmAppointmentService = confirmAppointmentService;
const markArrivedService = async (id) => {
    const appointment = await getAppointmentOrThrow(id);
    const isReturningFromHold = appointment.status === client_1.AppointmentStatus.ON_HOLD;
    const isFirstArrival = appointment.status === client_1.AppointmentStatus.CONFIRMED;
    if (!isReturningFromHold && !isFirstArrival) {
        throw new Error("Invalid status transition");
    }
    const arrivalTime = new Date();
    const lateThreshold = appointment.startTime
        ? new Date(appointment.startTime.getTime() + 15 * 60 * 1000)
        : null;
    const isLate = lateThreshold ? arrivalTime > lateThreshold : false;
    const updated = await prisma_1.prisma.appointment.update({
        where: { id },
        data: {
            arrivalTime,
            isPresent: true,
            isLate,
            isReturnPatient: isReturningFromHold ? true : appointment.isReturnPatient,
            status: client_1.AppointmentStatus.ARRIVED,
        },
    });
    return updated;
};
exports.markArrivedService = markArrivedService;
const getPriority = (item) => {
    if (!item.isLate && !item.isReturnPatient) {
        return "ON_TIME";
    }
    if (item.isReturnPatient) {
        return "RETURN";
    }
    return "LATE";
};
const getPriorityWeight = (priority) => {
    if (priority === "ON_TIME") {
        return 0;
    }
    if (priority === "RETURN") {
        return 1;
    }
    return 2;
};
const getQueueService = async (doctorId, date) => {
    if (!doctorId.trim()) {
        throw new Error("Doctor ID is required");
    }
    const dayStart = toDateOrThrow(date, "Invalid date");
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);
    const now = new Date();
    const noShowThreshold = new Date(now.getTime() - 30 * 60 * 1000);
    await prisma_1.prisma.appointment.updateMany({
        where: {
            doctorId: doctorId.trim(),
            date: {
                gte: dayStart,
                lt: dayEnd,
            },
            status: client_1.AppointmentStatus.CONFIRMED,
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
    const appointments = await prisma_1.prisma.appointment.findMany({
        where: {
            doctorId: doctorId.trim(),
            date: {
                gte: dayStart,
                lt: dayEnd,
            },
            status: client_1.AppointmentStatus.ARRIVED,
            isNoShow: false,
        },
        orderBy: {
            arrivalTime: "asc",
        },
    });
    const queue = appointments
        .filter((item) => item.status !== client_1.AppointmentStatus.ON_HOLD)
        .map((item) => ({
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
exports.getQueueService = getQueueService;
const setPriorityOverrideService = async (id, priority) => {
    return prisma_1.prisma.$transaction(async (tx) => {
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
        await (0, audit_1.createAuditLog)({
            userId: updated.bookedByUserId ?? undefined,
            action: "priority_override",
            entity: "APPOINTMENT",
            entityId: updated.id,
            metadata: { priority },
            tx,
        });
        logger_1.logger.info({ appointmentId: updated.id, priority }, "Appointment priority updated");
        return updated;
    });
};
exports.setPriorityOverrideService = setPriorityOverrideService;
const startConsultationService = async (id) => {
    return prisma_1.prisma.$transaction(async (tx) => {
        const appointment = await tx.appointment.findUnique({
            where: { id },
        });
        if (!appointment) {
            throw new Error("Appointment not found");
        }
        if (appointment.status === client_1.AppointmentStatus.IN_PROGRESS) {
            throw new Error("Appointment already started");
        }
        if (appointment.status !== client_1.AppointmentStatus.ARRIVED) {
            throw new Error("Invalid status transition");
        }
        const updated = await tx.appointment.update({
            where: { id },
            data: {
                status: client_1.AppointmentStatus.IN_PROGRESS,
            },
        });
        await (0, audit_1.createAuditLog)({
            userId: updated.bookedByUserId ?? undefined,
            action: "appointment_start",
            entity: "APPOINTMENT",
            entityId: updated.id,
            tx,
        });
        logger_1.logger.info({ appointmentId: updated.id }, "Appointment moved to IN_PROGRESS");
        return updated;
    });
};
exports.startConsultationService = startConsultationService;
const holdConsultationService = async (id) => {
    return prisma_1.prisma.$transaction(async (tx) => {
        const appointment = await tx.appointment.findUnique({
            where: { id },
        });
        if (!appointment) {
            throw new Error("Appointment not found");
        }
        if (appointment.status === client_1.AppointmentStatus.ON_HOLD) {
            throw new Error("Appointment already on hold");
        }
        if (appointment.status !== client_1.AppointmentStatus.IN_PROGRESS) {
            throw new Error("Invalid status transition");
        }
        const updated = await tx.appointment.update({
            where: { id },
            data: {
                status: client_1.AppointmentStatus.ON_HOLD,
                isPresent: false,
            },
        });
        await (0, audit_1.createAuditLog)({
            userId: updated.bookedByUserId ?? undefined,
            action: "appointment_hold",
            entity: "APPOINTMENT",
            entityId: updated.id,
            tx,
        });
        logger_1.logger.info({ appointmentId: updated.id }, "Appointment moved to ON_HOLD");
        return updated;
    });
};
exports.holdConsultationService = holdConsultationService;
const markReportReadyService = async (id) => {
    await getAppointmentOrThrow(id);
    return prisma_1.prisma.appointment.update({
        where: { id },
        data: {
            isReportReady: true,
        },
    });
};
exports.markReportReadyService = markReportReadyService;
const resumeConsultationService = async (id) => {
    return prisma_1.prisma.$transaction(async (tx) => {
        const appointment = await tx.appointment.findUnique({
            where: { id },
        });
        if (!appointment) {
            throw new Error("Appointment not found");
        }
        if (appointment.status === client_1.AppointmentStatus.IN_PROGRESS) {
            throw new Error("Appointment already in progress");
        }
        if (appointment.status !== client_1.AppointmentStatus.ARRIVED || !appointment.isReturnPatient) {
            throw new Error("Invalid status transition");
        }
        const updated = await tx.appointment.update({
            where: { id },
            data: {
                status: client_1.AppointmentStatus.IN_PROGRESS,
            },
        });
        await (0, audit_1.createAuditLog)({
            userId: updated.bookedByUserId ?? undefined,
            action: "appointment_resume",
            entity: "APPOINTMENT",
            entityId: updated.id,
            tx,
        });
        logger_1.logger.info({ appointmentId: updated.id }, "Appointment resumed to IN_PROGRESS");
        return updated;
    });
};
exports.resumeConsultationService = resumeConsultationService;
const completeConsultationService = async (id) => {
    return prisma_1.prisma.$transaction(async (tx) => {
        const appointment = await tx.appointment.findUnique({
            where: { id },
        });
        if (!appointment) {
            throw new Error("Appointment not found");
        }
        if (appointment.status === client_1.AppointmentStatus.COMPLETED) {
            throw new Error("Appointment already completed");
        }
        if (appointment.status !== client_1.AppointmentStatus.IN_PROGRESS) {
            throw new Error("Invalid status transition");
        }
        const updated = await tx.appointment.update({
            where: { id },
            data: {
                status: client_1.AppointmentStatus.COMPLETED,
            },
        });
        await (0, audit_1.createAuditLog)({
            userId: updated.bookedByUserId ?? undefined,
            action: "appointment_complete",
            entity: "APPOINTMENT",
            entityId: updated.id,
            tx,
        });
        logger_1.logger.info({ appointmentId: updated.id }, "Appointment completed");
        return updated;
    });
};
exports.completeConsultationService = completeConsultationService;
const getAppointmentStatusService = async (id, viewer) => {
    const appointment = await prisma_1.prisma.appointment.findUnique({
        where: { id },
    });
    if (!appointment) {
        throw new Error("Appointment not found");
    }
    if (viewer.role === role_1.Role.PATIENT) {
        const ownsAppointment = await prisma_1.prisma.userPatient.findFirst({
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
        };
    }
    const { start: dayStart, end: dayEnd } = getDayBounds(appointment.date);
    const operationalAppointments = await getOperationalAppointments(appointment.doctorId, dayStart, dayEnd);
    const queuePosition = operationalAppointments.findIndex((item) => item.id === appointment.id);
    const now = new Date();
    const delayMinutes = Math.max(0, Math.floor((now.getTime() - appointment.startTime.getTime()) / 60000));
    const isDelayed = delayMinutes > DELAY_THRESHOLD_MINUTES || appointment.status === client_1.AppointmentStatus.ON_HOLD;
    return {
        status: appointment.status,
        queuePosition: queuePosition >= 0 ? queuePosition + 1 : null,
        estimatedWaitTime: queuePosition >= 0 ? queuePosition * WAIT_TIME_PER_QUEUE_SLOT_MINUTES : 0,
        isDelayed,
    };
};
exports.getAppointmentStatusService = getAppointmentStatusService;
const getDoctorSummaryService = async (doctorId) => {
    const { start, end } = getDayBounds();
    const appointments = await prisma_1.prisma.appointment.findMany({
        where: {
            doctorId: doctorId.trim(),
            date: {
                gte: start,
                lt: end,
            },
            isNoShow: false,
            status: {
                in: [
                    client_1.AppointmentStatus.CONFIRMED,
                    client_1.AppointmentStatus.ARRIVED,
                    client_1.AppointmentStatus.IN_PROGRESS,
                    client_1.AppointmentStatus.ON_HOLD,
                    client_1.AppointmentStatus.COMPLETED,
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
    const waiting = appointments.filter((appointment) => appointment.status === client_1.AppointmentStatus.CONFIRMED ||
        appointment.status === client_1.AppointmentStatus.ARRIVED ||
        appointment.status === client_1.AppointmentStatus.ON_HOLD).length;
    const inProgress = appointments.filter((appointment) => appointment.status === client_1.AppointmentStatus.IN_PROGRESS).length;
    const completed = appointments.filter((appointment) => appointment.status === client_1.AppointmentStatus.COMPLETED).length;
    const delayed = appointments.filter((appointment) => {
        if (!appointment.startTime) {
            return false;
        }
        const minutesLate = Math.floor((Date.now() - appointment.startTime.getTime()) / 60000);
        return minutesLate > DELAY_THRESHOLD_MINUTES && appointment.status !== client_1.AppointmentStatus.COMPLETED;
    }).length;
    return {
        totalPatients,
        waiting,
        inProgress,
        completed,
        delayed,
    };
};
exports.getDoctorSummaryService = getDoctorSummaryService;
