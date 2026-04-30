"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const zod_1 = require("zod");
dotenv_1.default.config();
const envSchema = zod_1.z.object({
    NODE_ENV: zod_1.z.enum(["development", "test", "production"]).default("development"),
    JWT_SECRET: zod_1.z.string().min(32, "JWT_SECRET must be at least 32 characters"),
    DATABASE_URL: zod_1.z.string().min(1, "DATABASE_URL is required"),
    CORS_ORIGINS: zod_1.z.string().default("http://localhost:3000,http://localhost:5173"),
    PORT: zod_1.z.coerce.number().int().positive().default(3000),
    SMS_PROVIDER: zod_1.z.enum(["twilio"]).default("twilio"),
    TWILIO_ACCOUNT_SID: zod_1.z.string().optional(),
    TWILIO_AUTH_TOKEN: zod_1.z.string().optional(),
    TWILIO_FROM_NUMBER: zod_1.z.string().optional(),
    GLOBAL_RATE_LIMIT_WINDOW_MS: zod_1.z.coerce.number().int().positive().default(15 * 60 * 1000),
    GLOBAL_RATE_LIMIT_MAX: zod_1.z.coerce.number().int().positive().default(200),
}).superRefine((value, ctx) => {
    if (value.NODE_ENV !== "production") {
        return;
    }
    if (!value.TWILIO_ACCOUNT_SID) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ["TWILIO_ACCOUNT_SID"],
            message: "TWILIO_ACCOUNT_SID is required in production",
        });
    }
    if (!value.TWILIO_AUTH_TOKEN) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ["TWILIO_AUTH_TOKEN"],
            message: "TWILIO_AUTH_TOKEN is required in production",
        });
    }
    if (!value.TWILIO_FROM_NUMBER) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ["TWILIO_FROM_NUMBER"],
            message: "TWILIO_FROM_NUMBER is required in production",
        });
    }
});
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
    throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
}
exports.env = parsed.data;
