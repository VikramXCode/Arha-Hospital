import { Request, Response } from "express";
import {
  checkPhoneService,
  loginService,
  sendOtpService,
  signupService,
  verifyOtpService,
} from "./auth.service";

const phonePattern = /^\d{10}$/;
const thirtyMinutesInMs = 30 * 60 * 1000;

type PhoneBody = {
  phone?: string;
};

type VerifyOtpBody = {
  phone?: string;
  otp?: string;
};

type SignupBody = {
  phone?: string;
  name?: string;
  password?: string;
};

type LoginBody = {
  phone?: string;
  password?: string;
};

export const checkPhoneController = async (
  req: Request<{}, {}, PhoneBody>,
  res: Response
) => {
  try {
    const phone = req.body.phone?.trim();

    if (!phone || !phonePattern.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone number",
      });
    }

    const data = await checkPhoneService(phone);

    return res.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const sendOtpController = async (
  req: Request<{}, {}, PhoneBody>,
  res: Response
) => {
  try {
    const phone = req.body.phone?.trim();

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: "Phone is required",
      });
    }

    await sendOtpService(phone);

    return res.json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    if (error instanceof Error && error.message === "Invalid phone number") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const verifyOtpController = async (
  req: Request<{}, {}, VerifyOtpBody>,
  res: Response
) => {
  try {
    const phone = req.body.phone?.trim();
    const otp = req.body.otp?.trim();

    if (!phone || !otp) {
      return res.status(400).json({
        success: false,
        message: "Phone and OTP are required",
      });
    }

    await verifyOtpService(phone, otp);

    return res.json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (error) {
    if (error instanceof Error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const signupController = async (
  req: Request<{}, {}, SignupBody>,
  res: Response
) => {
  try {
    const phone = req.body.phone?.trim();
    const name = req.body.name?.trim();
    const password = req.body.password;

    if (!phone || !phonePattern.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone number",
      });
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Password is required",
      });
    }

    const data = await signupService(phone, name, password);

    return res.json({
      success: true,
      message: data.message,
    });
  } catch (error) {
    if (error instanceof Error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const loginController = async (
  req: Request<{}, {}, LoginBody>,
  res: Response
) => {
  try {
    const phone = req.body.phone?.trim();
    const password = req.body.password;

    if (!phone || !phonePattern.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone number",
      });
    }

    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Password is required",
      });
    }

    const { user, token } = await loginService(phone, password);

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "strict",
      maxAge: thirtyMinutesInMs,
    });

    return res.json({
      success: true,
      user,
    });
  } catch (error) {
    if (error instanceof Error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};