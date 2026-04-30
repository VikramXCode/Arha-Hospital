"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.notifyUser = void 0;
const twilio_1 = __importDefault(require("twilio"));
const env_1 = require("../config/env");
const logger_1 = require("./logger");
const notifyUser = async (phone, message) => {
    const trimmedPhone = typeof phone === "string" ? phone.trim() : "";
    if (!trimmedPhone) {
        logger_1.logger.warn({ message }, "Notification skipped: phone missing");
        return false;
    }
    if (env_1.env.NODE_ENV !== "production") {
        logger_1.logger.info({ phone: trimmedPhone, message }, "Notification sent (development fallback)");
        return true;
    }
    if (!env_1.env.TWILIO_ACCOUNT_SID || !env_1.env.TWILIO_AUTH_TOKEN || !env_1.env.TWILIO_FROM_NUMBER) {
        logger_1.logger.error({ phone: trimmedPhone }, "Twilio env variables are missing");
        return false;
    }
    try {
        const client = (0, twilio_1.default)(env_1.env.TWILIO_ACCOUNT_SID, env_1.env.TWILIO_AUTH_TOKEN);
        await client.messages.create({
            to: trimmedPhone,
            from: env_1.env.TWILIO_FROM_NUMBER,
            body: message,
        });
        logger_1.logger.info({ phone: trimmedPhone }, "Notification sent via Twilio");
        return true;
    }
    catch (error) {
        logger_1.logger.error({ error, phone: trimmedPhone }, "Failed to send SMS notification");
        return false;
    }
};
exports.notifyUser = notifyUser;
