"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginSchema = exports.signupSchema = exports.verifyOtpSchema = exports.sendOtpSchema = exports.checkPhoneSchema = void 0;
const zod_1 = require("zod");
const phoneSchema = zod_1.z.string().trim().regex(/^\d{10}$/, "Invalid phone number");
const passwordSchema = zod_1.z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .regex(/[a-z]/, "Password must include a lowercase letter")
    .regex(/[A-Z]/, "Password must include an uppercase letter")
    .regex(/\d/, "Password must include a number")
    .regex(/[^A-Za-z\d]/, "Password must include a special character");
const baseEnvelope = {
    params: zod_1.z.object({}).optional(),
    query: zod_1.z.object({}).optional(),
};
exports.checkPhoneSchema = zod_1.z.object({
    ...baseEnvelope,
    body: zod_1.z.object({
        phone: phoneSchema,
    }),
});
exports.sendOtpSchema = exports.checkPhoneSchema;
exports.verifyOtpSchema = zod_1.z.object({
    ...baseEnvelope,
    body: zod_1.z.object({
        phone: phoneSchema,
        otp: zod_1.z.string().trim().regex(/^\d{6}$/, "Invalid OTP"),
    }),
});
exports.signupSchema = zod_1.z.object({
    ...baseEnvelope,
    body: zod_1.z.object({
        phone: phoneSchema,
        name: zod_1.z.string().trim().min(1, "Name is required"),
        password: passwordSchema,
    }),
});
exports.loginSchema = zod_1.z.object({
    ...baseEnvelope,
    body: zod_1.z.object({
        phone: phoneSchema,
        password: zod_1.z.string().min(1, "Password is required"),
    }),
});
