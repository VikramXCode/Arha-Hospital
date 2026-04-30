import { Router } from "express";
import {
	checkPhoneController,
	loginController,
	sendOtpController,
	signupController,
	verifyOtpController,
} from "./auth.controller";
import { otpRateLimiter } from "../../middlewares/rate-limit-otp.middleware";
import { validateRequest } from "../../middlewares/validate-request.middleware";
import {
	checkPhoneSchema,
	loginSchema,
	sendOtpSchema,
	signupSchema,
	verifyOtpSchema,
} from "./auth.schemas";

const router = Router();

router.post("/check-phone", validateRequest(checkPhoneSchema), checkPhoneController);
router.post("/send-otp", validateRequest(sendOtpSchema), otpRateLimiter, sendOtpController);
router.post("/verify-otp", validateRequest(verifyOtpSchema), verifyOtpController);
router.post("/signup", validateRequest(signupSchema), signupController);
router.post("/login", validateRequest(loginSchema), loginController);

export default router;