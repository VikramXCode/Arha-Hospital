"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const auth_routes_1 = __importDefault(require("./modules/auth/auth.routes"));
const appointment_routes_1 = __importDefault(require("./modules/appointment/appointment.routes"));
const patient_routes_1 = __importDefault(require("./modules/patient/patient.routes"));
const reports_routes_1 = __importDefault(require("./modules/reports/reports.routes"));
const health_routes_1 = __importDefault(require("./modules/health/health.routes"));
const auth_middleware_1 = require("./middlewares/auth.middleware");
const env_1 = require("./config/env");
const error_middleware_1 = require("./middlewares/error.middleware");
const rate_limit_global_middleware_1 = require("./middlewares/rate-limit-global.middleware");
const app = (0, express_1.default)();
const allowedOrigins = env_1.env.CORS_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
            return;
        }
        callback(new Error("CORS policy violation"));
    },
    credentials: true,
}));
app.use((0, helmet_1.default)());
app.use(rate_limit_global_middleware_1.globalRateLimiter);
app.use(express_1.default.json());
app.use((0, cookie_parser_1.default)());
// ✅ connect routes HERE
app.use("/auth", auth_routes_1.default);
app.use("/patients", auth_middleware_1.authMiddleware, patient_routes_1.default);
app.use("/appointments", auth_middleware_1.authMiddleware, appointment_routes_1.default);
app.use("/reports", reports_routes_1.default);
app.use("/health", health_routes_1.default);
app.use(error_middleware_1.notFoundHandler);
app.use(error_middleware_1.globalErrorHandler);
exports.default = app;
