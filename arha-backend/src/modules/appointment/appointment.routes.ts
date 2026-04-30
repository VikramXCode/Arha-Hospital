import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { validateRequest } from "../../middlewares/validate-request.middleware";
import { authorizeRoles } from "../../middlewares/role.middleware";
import { Role } from "../../types/role";

import {
  completeAppointmentController,
  confirmAppointmentController,
  createAppointmentController,
  getAppointmentStatusController,
  getDoctorSummaryController,
  getQueueController,
  holdAppointmentController,
  markArrivedController,
  markReportReadyController,
  resumeAppointmentController,
  setPriorityOverrideController,
  startAppointmentController,
} from "./appointment.controller";

import {
  appointmentIdParamsSchema,
  appointmentStatusSchema,
  confirmAppointmentSchema,
  createAppointmentSchema,
  doctorSummarySchema,
  priorityOverrideSchema,
} from "./appointment.schemas";

const router = Router();

router.post(
  "/",
  authMiddleware,
  authorizeRoles(Role.PATIENT, Role.RECEPTIONIST, Role.ADMIN),
  validateRequest(createAppointmentSchema),
  createAppointmentController
);

// ✅ FIXED ORDER (static routes first)
router.get("/queue", authMiddleware, getQueueController);

router.get(
  "/doctor-summary",
  authMiddleware,
  authorizeRoles(Role.ADMIN, Role.DOCTOR, Role.NURSE, Role.RECEPTIONIST),
  validateRequest(doctorSummarySchema),
  getDoctorSummaryController
);

// dynamic routes AFTER
router.get(
  "/:id/status",
  authMiddleware,
  validateRequest(appointmentStatusSchema),
  getAppointmentStatusController
);

router.post(
  "/:id/confirm",
  authMiddleware,
  authorizeRoles(Role.RECEPTIONIST),
  validateRequest(confirmAppointmentSchema),
  confirmAppointmentController
);

router.patch(
  "/:id/arrive",
  authMiddleware,
  validateRequest(appointmentIdParamsSchema),
  markArrivedController
);

router.patch(
  "/:id/start",
  authMiddleware,
  authorizeRoles(Role.NURSE),
  validateRequest(appointmentIdParamsSchema),
  startAppointmentController
);

router.patch(
  "/:id/hold",
  authMiddleware,
  authorizeRoles(Role.DOCTOR),
  validateRequest(appointmentIdParamsSchema),
  holdAppointmentController
);

router.patch(
  "/:id/report-ready",
  authMiddleware,
  authorizeRoles(Role.DOCTOR),
  validateRequest(appointmentIdParamsSchema),
  markReportReadyController
);

router.patch(
  "/:id/resume",
  authMiddleware,
  authorizeRoles(Role.NURSE, Role.DOCTOR),
  validateRequest(appointmentIdParamsSchema),
  resumeAppointmentController
);

router.patch(
  "/:id/complete",
  authMiddleware,
  authorizeRoles(Role.DOCTOR),
  validateRequest(appointmentIdParamsSchema),
  completeAppointmentController
);

router.patch(
  "/:id/priority",
  authMiddleware,
  authorizeRoles(Role.RECEPTIONIST, Role.NURSE),
  validateRequest(priorityOverrideSchema),
  setPriorityOverrideController
);

export default router;