"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalErrorHandler = exports.notFoundHandler = exports.AppError = void 0;
const zod_1 = require("zod");
const logger_1 = require("../lib/logger");
class AppError extends Error {
    constructor(message, statusCode = 400) {
        super(message);
        this.statusCode = statusCode;
    }
}
exports.AppError = AppError;
const notFoundHandler = (_req, res) => {
    return res.status(404).json({
        success: false,
        message: "Not found",
    });
};
exports.notFoundHandler = notFoundHandler;
const formatValidationErrors = (error) => {
    return error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
    }));
};
const globalErrorHandler = (error, req, res, _next) => {
    logger_1.logger.error({
        method: req.method,
        path: req.originalUrl,
        stack: error instanceof Error ? error.stack : undefined,
        error,
    }, "Unhandled request error");
    if (error instanceof zod_1.ZodError) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: formatValidationErrors(error),
        });
    }
    if (error instanceof AppError) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }
    return res.status(500).json({
        success: false,
        message: "Internal server error",
    });
};
exports.globalErrorHandler = globalErrorHandler;
