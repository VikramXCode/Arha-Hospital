"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.otpRateLimiter = void 0;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const otpRequestStore = new Map();
const otpRateLimiter = (req, res, next) => {
    const phone = typeof req.body?.phone === "string" ? req.body.phone.trim() : "";
    if (!phone) {
        return res.status(400).json({
            success: false,
            message: "Phone is required",
        });
    }
    const now = Date.now();
    const recentTimestamps = (otpRequestStore.get(phone) ?? []).filter((timestamp) => now - timestamp < WINDOW_MS);
    if (recentTimestamps.length >= MAX_REQUESTS) {
        otpRequestStore.set(phone, recentTimestamps);
        return res.status(429).json({
            success: false,
            message: "Too many OTP requests. Please try again later.",
        });
    }
    recentTimestamps.push(now);
    otpRequestStore.set(phone, recentTimestamps);
    next();
};
exports.otpRateLimiter = otpRateLimiter;
