import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware";
import { authorizeRoles } from "../../middlewares/role.middleware";
import { validateRequest } from "../../middlewares/validate-request.middleware";
import { Role } from "../../types/role";
import { getDailyReportController } from "./reports.controller";
import { dailyReportSchema } from "./reports.schemas";

const router = Router();

router.get(
  "/daily",
  authMiddleware,
  authorizeRoles(Role.ADMIN, Role.RECEPTIONIST),
  validateRequest(dailyReportSchema),
  getDailyReportController
);

export default router;