import { Router } from "express";
import {
	createPatientController,
	getMyPatientsController,
	shareAccessController,
} from "./patient.controller";
import { validateRequest } from "../../middlewares/validate-request.middleware";
import { createPatientSchema, shareAccessSchema } from "./patient.schemas";

const router = Router();

router.post("/", validateRequest(createPatientSchema), createPatientController);
router.get("/my", getMyPatientsController);
router.post("/:patientId/share", validateRequest(shareAccessSchema), shareAccessController);

export default router;