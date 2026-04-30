import { z } from "zod";

const baseEnvelope = {
  params: z.object({}).optional(),
  query: z.object({}).optional(),
};

export const createPatientSchema = z.object({
  ...baseEnvelope,
  body: z.object({
    name: z.string().trim().min(1, "Name is required"),
    dob: z.string().trim().optional(),
    gender: z.string().trim().optional(),
    relation: z.string().trim().optional(),
  }),
});

export const shareAccessSchema = z.object({
  ...baseEnvelope,
  params: z.object({
    patientId: z.string().trim().min(1, "Patient ID is required"),
  }),
  body: z.object({
    phone: z.string().trim().regex(/^\d{10}$/, "Invalid phone number"),
  }),
});