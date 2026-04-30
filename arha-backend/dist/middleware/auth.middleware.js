"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const role_1 = require("../types/role");
const getCookieValue = (cookieHeader, cookieName) => {
    if (!cookieHeader) {
        return null;
    }
    const cookies = cookieHeader.split(";").map((cookie) => cookie.trim());
    const matchedCookie = cookies.find((cookie) => cookie.startsWith(`${cookieName}=`));
    if (!matchedCookie) {
        return null;
    }
    return decodeURIComponent(matchedCookie.slice(cookieName.length + 1));
};
const authMiddleware = (req, res, next) => {
    const cookieToken = getCookieValue(req.headers.cookie, "token");
    const bearerToken = req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.slice(7)
        : undefined;
    const token = cookieToken ?? bearerToken;
    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized",
        });
    }
    try {
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_SECRET);
        req.user = {
            userId: decoded.userId,
            phone: decoded.phone,
            role: decoded.role ?? role_1.Role.PATIENT,
        };
        return next();
    }
    catch {
        return res.status(401).json({
            success: false,
            message: "Unauthorized",
        });
    }
};
exports.authMiddleware = authMiddleware;
