import { z } from "zod";

const baseEnvelope = {
  params: z.object({}).optional(),
  query: z.object({}).optional(),
};

export const createAppointmentSchema = z.object({
  ...baseEnvelope,
  body: z.object({
    patientId: z.string().trim().min(1, "Patient ID is required"),
    hospitalId: z.string().trim().min(1, "Hospital ID is required"),
    preferredTime: z.enum(["MORNING", "AFTERNOON", "EVENING"]),
    date: z.string().trim().datetime({ message: "Invalid appointment date" }),
    description: z.string().trim().max(500, "Description must be at most 500 characters").optional(),
  }),
});

export const appointmentIdParamsSchema = z.object({
  ...baseEnvelope,
  params: z.object({
    id: z.string().trim().min(1, "Appointment ID is required"),
  }),
});

export const appointmentStatusSchema = appointmentIdParamsSchema;

export const doctorSummarySchema = z.object({
  ...baseEnvelope,
  query: z.object({
    doctorId: z.string().trim().min(1, "Doctor ID is required"),
  }),
});

export const confirmAppointmentSchema = z.object({
  ...baseEnvelope,
  params: z.object({
    id: z.string().trim().min(1, "Appointment ID is required"),
  }),
  body: z.object({
    doctorId: z.string().trim().min(1, "Doctor ID is required"),
    startTime: z.string().trim().datetime({ message: "Invalid start time" }),
  }),
});

export const priorityOverrideSchema = z.object({
  ...baseEnvelope,
  params: z.object({
    id: z.string().trim().min(1, "Appointment ID is required"),
  }),
  body: z.object({
    priority: z.number().int().nonnegative().nullable(),
  }),
});

export const emptyAppointmentSchema = appointmentIdParamsSchema;