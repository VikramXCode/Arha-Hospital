"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shareAccessSchema = exports.createPatientSchema = void 0;
const zod_1 = require("zod");
const baseEnvelope = {
    params: zod_1.z.object({}).optional(),
    query: zod_1.z.object({}).optional(),
};
exports.createPatientSchema = zod_1.z.object({
    ...baseEnvelope,
    body: zod_1.z.object({
        name: zod_1.z.string().trim().min(1, "Name is required"),
        dob: zod_1.z.string().trim().optional(),
        gender: zod_1.z.string().trim().optional(),
        relation: zod_1.z.string().trim().optional(),
    }),
});
exports.shareAccessSchema = zod_1.z.object({
    ...baseEnvelope,
    params: zod_1.z.object({
        patientId: zod_1.z.string().trim().min(1, "Patient ID is required"),
    }),
    body: zod_1.z.object({
        phone: zod_1.z.string().trim().regex(/^\d{10}$/, "Invalid phone number"),
    }),
});
