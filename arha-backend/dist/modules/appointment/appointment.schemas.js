"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emptyAppointmentSchema = exports.priorityOverrideSchema = exports.confirmAppointmentSchema = exports.doctorSummarySchema = exports.appointmentStatusSchema = exports.appointmentIdParamsSchema = void 0;
const zod_1 = require("zod");
const baseEnvelope = {
    params: zod_1.z.object({}).optional(),
    query: zod_1.z.object({}).optional(),
};
exports.appointmentIdParamsSchema = zod_1.z.object({
    ...baseEnvelope,
    params: zod_1.z.object({
        id: zod_1.z.string().trim().min(1, "Appointment ID is required"),
    }),
});
exports.appointmentStatusSchema = exports.appointmentIdParamsSchema;
exports.doctorSummarySchema = zod_1.z.object({
    ...baseEnvelope,
    query: zod_1.z.object({
        doctorId: zod_1.z.string().trim().min(1, "Doctor ID is required"),
    }),
});
exports.confirmAppointmentSchema = zod_1.z.object({
    ...baseEnvelope,
    params: zod_1.z.object({
        id: zod_1.z.string().trim().min(1, "Appointment ID is required"),
    }),
    body: zod_1.z.object({
        doctorId: zod_1.z.string().trim().min(1, "Doctor ID is required"),
        startTime: zod_1.z.string().trim().datetime({ message: "Invalid start time" }),
    }),
});
exports.priorityOverrideSchema = zod_1.z.object({
    ...baseEnvelope,
    params: zod_1.z.object({
        id: zod_1.z.string().trim().min(1, "Appointment ID is required"),
    }),
    body: zod_1.z.object({
        priority: zod_1.z.number().int().nonnegative().nullable(),
    }),
});
exports.emptyAppointmentSchema = exports.appointmentIdParamsSchema;
