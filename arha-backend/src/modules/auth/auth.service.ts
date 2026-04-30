import { prisma } from "../../lib/prisma";
import { SystemRole } from "@prisma/client";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { env } from "../../config/env";
import { createAuditLog } from "../../lib/audit";
import { logger } from "../../lib/logger";

const phonePattern = /^\d{10}$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

const isValidPhone = (phone: string) => phonePattern.test(phone);
const isValidPassword = (password: string) => passwordPattern.test(password);

const sanitizeUser = (user: {
  id: string;
  name: string | null;
  phone: string;
  role: SystemRole;
}) => ({
  id: user.id,
  name: user.name,
  phone: user.phone,
  role: user.role,
});

export const checkPhoneService = async (phone: string) => {
  const user = await prisma.user.findUnique({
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

export const sendOtpService = async (phone: string) => {
  if (!isValidPhone(phone)) {
    throw new Error("Invalid phone number");
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await prisma.otp.deleteMany({
    where: { phone },
  });

  const createdOtp = await prisma.otp.create({
    data: {
      phone,
      otp,
      expiresAt,
      attempts: 0,
      isVerified: false,
    },
  });

  logger.info({ phone, otp }, "OTP generated");

  return createdOtp;
};

export const verifyOtpService = async (phone: string, otp: string) => {
  if (!isValidPhone(phone)) {
    throw new Error("Invalid phone number");
  }

  const otpRecord = await prisma.otp.findFirst({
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
    await prisma.otp.update({
      where: { id: otpRecord.id },
      data: {
        attempts: {
          increment: 1,
        },
      },
    });

    throw new Error("Invalid OTP");
  }

  await prisma.otp.update({
    where: { id: otpRecord.id },
    data: {
      isVerified: true,
    },
  });

  logger.info({ phone }, "OTP verified");

  return {
    success: true,
  };
};

export const signupService = async (phone: string, name: string, password: string) => {
  if (!isValidPhone(phone)) {
    throw new Error("Invalid phone number");
  }

  if (!name.trim()) {
    throw new Error("Name is required");
  }

  if (!isValidPassword(password)) {
    throw new Error(
      "Password must be at least 8 characters and include uppercase, lowercase, number, and special character"
    );
  }

  const otpRecord = await prisma.otp.findFirst({
    where: { phone },
    orderBy: {
      createdAt: "desc",
    },
  });

  if (!otpRecord || otpRecord.isVerified !== true || otpRecord.expiresAt < new Date()) {
    throw new Error("OTP not verified or expired");
  }

  const existingUser = await prisma.user.findUnique({
    where: { phone },
  });

  if (existingUser) {
    throw new Error("User already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      phone,
      name: name.trim(),
      password: hashedPassword,
      role: SystemRole.PATIENT,
    },
  });

  const createdUser = await prisma.user.findUnique({
    where: { phone },
  });

  if (createdUser) {
    await createAuditLog({
      userId: createdUser.id,
      action: "signup",
      entity: "AUTH",
      entityId: createdUser.id,
      metadata: { phone },
    });

    logger.info({ userId: createdUser.id, phone }, "Signup completed");
  }

  await prisma.otp.deleteMany({
    where: { phone },
  });

  return {
    success: true,
    message: "Signup successful",
  };
};

export const loginService = async (phone: string, password: string) => {
  if (!isValidPhone(phone)) {
    throw new Error("Invalid phone number");
  }

  if (!password) {
    throw new Error("Password is required");
  }

  const user = await prisma.user.findUnique({
    where: { phone },
  });

  if (!user) {
    throw new Error("User not found");
  }

  if (!user.password) {
    throw new Error("Please complete signup first");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new Error("Invalid credentials");
  }

  const token = jwt.sign(
    {
      userId: user.id,
      phone: user.phone,
      role: user.role,
    },
    env.JWT_SECRET,
    {
      expiresIn: "30m",
    }
  );

  await createAuditLog({
    userId: user.id,
    action: "login",
    entity: "AUTH",
    entityId: user.id,
    metadata: { phone },
  });

  logger.info({ userId: user.id, role: user.role }, "Login successful");

  return {
    user: sanitizeUser(user),
    token,
  };
};