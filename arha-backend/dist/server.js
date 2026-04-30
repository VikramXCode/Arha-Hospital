"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const http_1 = require("http");
const app_1 = __importDefault(require("./app"));
const logger_1 = require("./lib/logger");
const socket_1 = require("./lib/socket");
const env_1 = require("./config/env");
const appointment_monitor_1 = require("./modules/appointment/appointment.monitor");
const PORT = env_1.env.PORT;
const server = (0, http_1.createServer)(app_1.default);
(0, socket_1.initSocket)(server);
setInterval(() => {
    void (0, appointment_monitor_1.monitorStuckAppointments)();
}, 5 * 60 * 1000);
process.on("uncaughtException", (error) => {
    logger_1.logger.fatal({ error, stack: error.stack }, "Uncaught exception");
});
process.on("unhandledRejection", (reason) => {
    logger_1.logger.fatal({ reason }, "Unhandled promise rejection");
});
server.listen(PORT, () => {
    logger_1.logger.info(`Server running on port ${PORT} in ${env_1.env.NODE_ENV} mode`);
});
