"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginController = exports.signupController = exports.verifyOtpController = exports.sendOtpController = exports.checkPhoneController = void 0;
const auth_service_1 = require("./auth.service");
const phonePattern = /^\d{10}$/;
const thirtyMinutesInMs = 30 * 60 * 1000;
const checkPhoneController = async (req, res) => {
    try {
        const phone = req.body.phone?.trim();
        if (!phone || !phonePattern.test(phone)) {
            return res.status(400).json({
                success: false,
                message: "Invalid phone number",
            });
        }
        const data = await (0, auth_service_1.checkPhoneService)(phone);
        return res.json({
            success: true,
            data,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.checkPhoneController = checkPhoneController;
const sendOtpController = async (req, res) => {
    try {
        const phone = req.body.phone?.trim();
        if (!phone) {
            return res.status(400).json({
                success: false,
                message: "Phone is required",
            });
        }
        await (0, auth_service_1.sendOtpService)(phone);
        return res.json({
            success: true,
            message: "OTP sent successfully",
        });
    }
    catch (error) {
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
exports.sendOtpController = sendOtpController;
const verifyOtpController = async (req, res) => {
    try {
        const phone = req.body.phone?.trim();
        const otp = req.body.otp?.trim();
        if (!phone || !otp) {
            return res.status(400).json({
                success: false,
                message: "Phone and OTP are required",
            });
        }
        await (0, auth_service_1.verifyOtpService)(phone, otp);
        return res.json({
            success: true,
            message: "OTP verified successfully",
        });
    }
    catch (error) {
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
exports.verifyOtpController = verifyOtpController;
const signupController = async (req, res) => {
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
        const data = await (0, auth_service_1.signupService)(phone, name, password);
        return res.json({
            success: true,
            message: data.message,
        });
    }
    catch (error) {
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
exports.signupController = signupController;
const loginController = async (req, res) => {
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
        const { user, token } = await (0, auth_service_1.loginService)(phone, password);
        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "strict",
            maxAge: thirtyMinutesInMs,
        });
        return res.json({
            success: true,
            user,
        });
    }
    catch (error) {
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
exports.loginController = loginController;
