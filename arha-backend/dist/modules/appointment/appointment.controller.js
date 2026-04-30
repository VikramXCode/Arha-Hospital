"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setPriorityOverrideController = exports.completeAppointmentController = exports.resumeAppointmentController = exports.markReportReadyController = exports.holdAppointmentController = exports.startAppointmentController = exports.getQueueController = exports.markArrivedController = exports.confirmAppointmentController = exports.getDoctorSummaryController = exports.getAppointmentStatusController = void 0;
const appointment_service_1 = require("./appointment.service");
const appointment_socket_1 = require("./appointment.socket");
const formatDateForQueue = (date) => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, "0");
    const day = `${date.getDate()}`.padStart(2, "0");
    return `${year}-${month}-${day}`;
};
const getAppointmentStatusController = async (req, res) => {
    try {
        const user = req.user;
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const data = await (0, appointment_service_1.getAppointmentStatusService)(req.params.id, {
            userId: user.userId,
            role: user.role,
        });
        return res.json({
            success: true,
            data,
        });
    }
    catch (error) {
        return res.status(error instanceof Error && error.message === "Forbidden" ? 403 : 400).json({
            success: false,
            message: error instanceof Error ? error.message : "Unable to fetch appointment status",
        });
    }
};
exports.getAppointmentStatusController = getAppointmentStatusController;
const getDoctorSummaryController = async (req, res) => {
    try {
        const doctorId = req.query.doctorId?.trim();
        if (!doctorId) {
            return res.status(400).json({
                success: false,
                message: "Doctor ID is required",
            });
        }
        const data = await (0, appointment_service_1.getDoctorSummaryService)(doctorId);
        return res.json({
            success: true,
            data,
        });
    }
    catch (error) {
        return res.status(400).json({
            success: false,
            message: error instanceof Error ? error.message : "Unable to fetch doctor summary",
        });
    }
};
exports.getDoctorSummaryController = getDoctorSummaryController;
const confirmAppointmentController = async (req, res) => {
    try {
        const doctorId = req.body.doctorId?.trim();
        const startTime = req.body.startTime?.trim();
        if (!doctorId || !startTime) {
            return res.status(400).json({
                success: false,
                message: "Doctor ID and start time are required",
            });
        }
        const data = await (0, appointment_service_1.confirmAppointmentService)(req.params.id, {
            doctorId,
            startTime,
        });
        if (data.doctorId) {
            await (0, appointment_socket_1.emitQueueUpdate)(data.doctorId, formatDateForQueue(data.date));
        }
        return res.json({
            success: true,
            data,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.confirmAppointmentController = confirmAppointmentController;
const markArrivedController = async (req, res) => {
    try {
        const data = await (0, appointment_service_1.markArrivedService)(req.params.id);
        if (data.doctorId) {
            await (0, appointment_socket_1.emitQueueUpdate)(data.doctorId, formatDateForQueue(data.date));
        }
        return res.json({
            success: true,
            data,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.markArrivedController = markArrivedController;
const getQueueController = async (req, res) => {
    try {
        const doctorId = req.query.doctorId?.trim();
        const date = req.query.date?.trim();
        if (!doctorId || !date) {
            return res.status(400).json({
                success: false,
                message: "Doctor ID and date are required",
            });
        }
        const data = await (0, appointment_service_1.getQueueService)(doctorId, date);
        return res.json({
            success: true,
            data,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.getQueueController = getQueueController;
const startAppointmentController = async (req, res) => {
    try {
        const data = await (0, appointment_service_1.startConsultationService)(req.params.id);
        if (data.doctorId) {
            await (0, appointment_socket_1.emitQueueNext)(data.doctorId, formatDateForQueue(data.date));
        }
        return res.json({
            success: true,
            data,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.startAppointmentController = startAppointmentController;
const holdAppointmentController = async (req, res) => {
    try {
        const data = await (0, appointment_service_1.holdConsultationService)(req.params.id);
        if (data.doctorId) {
            await (0, appointment_socket_1.emitQueueUpdate)(data.doctorId, formatDateForQueue(data.date));
        }
        return res.json({
            success: true,
            data,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.holdAppointmentController = holdAppointmentController;
const markReportReadyController = async (req, res) => {
    try {
        const data = await (0, appointment_service_1.markReportReadyService)(req.params.id);
        return res.json({
            success: true,
            data,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.markReportReadyController = markReportReadyController;
const resumeAppointmentController = async (req, res) => {
    try {
        const data = await (0, appointment_service_1.resumeConsultationService)(req.params.id);
        if (data.doctorId) {
            await (0, appointment_socket_1.emitQueueUpdate)(data.doctorId, formatDateForQueue(data.date));
        }
        return res.json({
            success: true,
            data,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.resumeAppointmentController = resumeAppointmentController;
const completeAppointmentController = async (req, res) => {
    try {
        const data = await (0, appointment_service_1.completeConsultationService)(req.params.id);
        if (data.doctorId) {
            await (0, appointment_socket_1.emitQueueUpdate)(data.doctorId, formatDateForQueue(data.date));
        }
        return res.json({
            success: true,
            data,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.completeAppointmentController = completeAppointmentController;
const setPriorityOverrideController = async (req, res) => {
    try {
        if (!Object.prototype.hasOwnProperty.call(req.body, "priority")) {
            return res.status(400).json({
                success: false,
                message: "Priority is required",
            });
        }
        const priority = req.body.priority ?? null;
        const data = await (0, appointment_service_1.setPriorityOverrideService)(req.params.id, priority);
        if (data.doctorId) {
            await (0, appointment_socket_1.emitQueueUpdate)(data.doctorId, formatDateForQueue(data.date));
        }
        return res.json({
            success: true,
            data,
        });
    }
    catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.setPriorityOverrideController = setPriorityOverrideController;
