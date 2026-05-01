import { Router } from "express";
import * as controller from "./reception.controller";

const router = Router();

router.get("/summary", controller.getSummary);
router.get("/tokens", controller.getPending);
router.post("/tokens/:id/approve", controller.postApprove);

export default router;
