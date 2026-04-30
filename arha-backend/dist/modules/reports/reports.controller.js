"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDailyReportController = void 0;
const reports_service_1 = require("./reports.service");
const getDailyReportController = async (_req, res) => {
    try {
        const data = await (0, reports_service_1.getDailyReportService)();
        return res.json({
            success: true,
            data,
        });
    }
    catch (error) {
        return res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : "Internal server error",
        });
    }
};
exports.getDailyReportController = getDailyReportController;
