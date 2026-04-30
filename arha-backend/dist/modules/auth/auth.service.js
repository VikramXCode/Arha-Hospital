"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginService = exports.signupService = exports.verifyOtpService = exports.sendOtpService = exports.checkPhoneService = void 0;
const prisma_1 = require("../../lib/prisma");
const client_1 = require("@prisma/client");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const env_1 = require("../../config/env");
const audit_1 = require("../../lib/audit");
const logger_1 = require("../../lib/logger");
const phonePattern = /^\d{10}$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;
const isValidPhone = (phone) => phonePattern.test(phone);
const isValidPassword = (password) => passwordPattern.test(password);
const sanitizeUser = (user) => ({
    id: user.id,
    name: user.name,
    phone: user.phone,
    role: user.role,
});
const checkPhoneService = async (phone) => {
    const user = await prisma_1.prisma.user.findUnique({
        where: { phone },
    });
    if (!user) {
        return {
            exists: false,
        };
    }
    return {
        exists: true,
        hasPassword: !!user.password,
        name: user.name ?? "",
    };
};
exports.checkPhoneService = checkPhoneService;
const sendOtpService = async (phone) => {
    if (!isValidPhone(phone)) {
        throw new Error("Invalid phone number");
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await prisma_1.prisma.otp.deleteMany({
        where: { phone },
    });
    const createdOtp = await prisma_1.prisma.otp.create({
        data: {
            phone,
            otp,
            expiresAt,
            attempts: 0,
            isVerified: false,
        },
    });
    logger_1.logger.info({ phone, otp }, "OTP generated");
    return createdOtp;
};
exports.sendOtpService = sendOtpService;
const verifyOtpService = async (phone, otp) => {
    if (!isValidPhone(phone)) {
        throw new Error("Invalid phone number");
    }
    const otpRecord = await prisma_1.prisma.otp.findFirst({
        where: { phone },
        orderBy: {
            createdAt: "desc",
        },
    });
    if (!otpRecord) {
        throw new Error("OTP not found");
    }
    if (otpRecord.expiresAt < new Date()) {
        throw new Error("OTP expired");
    }
    if (otpRecord.attempts >= 5) {
        throw new Error("Too many attempts");
    }
    if (otpRecord.otp !== otp) {
        await prisma_1.prisma.otp.update({
            where: { id: otpRecord.id },
            data: {
                attempts: {
                    increment: 1,
                },
            },
        });
        throw new Error("Invalid OTP");
    }
    await prisma_1.prisma.otp.update({
        where: { id: otpRecord.id },
        data: {
            isVerified: true,
        },
    });
    logger_1.logger.info({ phone }, "OTP verified");
    return {
        success: true,
    };
};
exports.verifyOtpService = verifyOtpService;
const signupService = async (phone, name, password) => {
    if (!isValidPhone(phone)) {
        throw new Error("Invalid phone number");
    }
    if (!name.trim()) {
        throw new Error("Name is required");
    }
    if (!isValidPassword(password)) {
        throw new Error("Password must be at least 8 characters and include uppercase, lowercase, number, and special character");
    }
    const otpRecord = await prisma_1.prisma.otp.findFirst({
        where: { phone },
        orderBy: {
            createdAt: "desc",
        },
    });
    if (!otpRecord || otpRecord.isVerified !== true || otpRecord.expiresAt < new Date()) {
        throw new Error("OTP not verified or expired");
    }
    const existingUser = await prisma_1.prisma.user.findUnique({
        where: { phone },
    });
    if (existingUser) {
        throw new Error("User already exists");
    }
    const hashedPassword = await bcrypt_1.default.hash(password, 10);
    await prisma_1.prisma.user.create({
        data: {
            phone,
            name: name.trim(),
            password: hashedPassword,
            role: client_1.SystemRole.PATIENT,
        },
    });
    const createdUser = await prisma_1.prisma.user.findUnique({
        where: { phone },
    });
    if (createdUser) {
        await (0, audit_1.createAuditLog)({
            userId: createdUser.id,
            action: "signup",
            entity: "AUTH",
            entityId: createdUser.id,
            metadata: { phone },
        });
        logger_1.logger.info({ userId: createdUser.id, phone }, "Signup completed");
    }
    await prisma_1.prisma.otp.deleteMany({
        where: { phone },
    });
    return {
        success: true,
        message: "Signup successful",
    };
};
exports.signupService = signupService;
const loginService = async (phone, password) => {
    if (!isValidPhone(phone)) {
        throw new Error("Invalid phone number");
    }
    if (!password) {
        throw new Error("Password is required");
    }
    const user = await prisma_1.prisma.user.findUnique({
        where: { phone },
    });
    if (!user) {
        throw new Error("User not found");
    }
    if (!user.password) {
        throw new Error("Please complete signup first");
    }
    const isPasswordValid = await bcrypt_1.default.compare(password, user.password);
    if (!isPasswordValid) {
        throw new Error("Invalid credentials");
    }
    const token = jsonwebtoken_1.default.sign({
        userId: user.id,
        phone: user.phone,
        role: user.role,
    }, env_1.env.JWT_SECRET, {
        expiresIn: "30m",
    });
    await (0, audit_1.createAuditLog)({
        userId: user.id,
        action: "login",
        entity: "AUTH",
        entityId: user.id,
        metadata: { phone },
    });
    logger_1.logger.info({ userId: user.id, role: user.role }, "Login successful");
    return {
        user: sanitizeUser(user),
        token,
    };
};
exports.loginService = loginService;
