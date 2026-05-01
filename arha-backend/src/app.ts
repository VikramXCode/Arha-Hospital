import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";

import authRoutes from "./modules/auth/auth.routes";
import appointmentRoutes from "./modules/appointment/appointment.routes";
import patientRoutes from "./modules/patient/patient.routes";
import reportRoutes from "./modules/reports/reports.routes";
import receptionRoutes from "./modules/reception/reception.routes";
import healthRoutes from "./modules/health/health.routes";

import { authMiddleware } from "./middlewares/auth.middleware";
import { env } from "./config/env";
import { globalErrorHandler, notFoundHandler } from "./middlewares/error.middleware";
import { globalRateLimiter } from "./middlewares/rate-limit-global.middleware";
import { requestLoggingMiddleware } from "./middlewares/request-logging.middleware";
import { idempotencyMiddleware } from "./middlewares/idempotency.middleware";

const app = express();

// ✅ CORS setup
const allowedOrigins: string[] = env.CORS_ORIGINS.split(",")
  .map((origin: string) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin: string | undefined, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("CORS policy violation"));
    },
    credentials: true,
  })
);

// ✅ Security + middleware
app.use(helmet());
app.use(requestLoggingMiddleware);
app.use(globalRateLimiter);

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/patients", authMiddleware, idempotencyMiddleware, patientRoutes);
app.use("/api/appointments", authMiddleware, idempotencyMiddleware, appointmentRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/reception", receptionRoutes);
app.use("/api/health", healthRoutes);

// ✅ Error handling
app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;