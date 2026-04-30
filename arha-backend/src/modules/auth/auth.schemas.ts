import { z } from "zod";

const phoneSchema = z.string().trim().regex(/^\d{10}$/, "Invalid phone number");
const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long")
  .regex(/[a-z]/, "Password must include a lowercase letter")
  .regex(/[A-Z]/, "Password must include an uppercase letter")
  .regex(/\d/, "Password must include a number")
  .regex(/[^A-Za-z\d]/, "Password must include a special character");

const baseEnvelope = {
  params: z.object({}).optional(),
  query: z.object({}).optional(),
};

export const checkPhoneSchema = z.object({
  ...baseEnvelope,
  body: z.object({
    phone: phoneSchema,
  }),
});

export const sendOtpSchema = checkPhoneSchema;

export const verifyOtpSchema = z.object({
  ...baseEnvelope,
  body: z.object({
    phone: phoneSchema,
    otp: z.string().trim().regex(/^\d{6}$/, "Invalid OTP"),
  }),
});

export const signupSchema = z.object({
  ...baseEnvelope,
  body: z.object({
    phone: phoneSchema,
    name: z.string().trim().min(1, "Name is required"),
    password: passwordSchema,
  }),
});

export const loginSchema = z.object({
  ...baseEnvelope,
  body: z.object({
    phone: phoneSchema,
    password: z.string().min(1, "Password is required"),
  }),
});