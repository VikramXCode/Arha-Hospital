"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shareAccessController = exports.getMyPatientsController = exports.createPatientController = void 0;
const patient_service_1 = require("./patient.service");
const createPatientController = async (req, res) => {
    try {
        const userId = req.user?.userId;
        const name = req.body.name?.trim();
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Name is required",
            });
        }
        const data = await (0, patient_service_1.createPatientService)(userId, {
            name,
            dob: req.body.dob?.trim(),
            gender: req.body.gender?.trim(),
            relation: req.body.relation?.trim(),
        });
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
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.createPatientController = createPatientController;
const getMyPatientsController = async (req, res) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        const patients = await (0, patient_service_1.getMyPatientsService)(userId);
        return res.json({
            success: true,
            data: patients,
        });
    }
    catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.getMyPatientsController = getMyPatientsController;
const shareAccessController = async (req, res) => {
    try {
        console.log("Share API hit");
        const userId = req.user?.userId;
        const patientId = req.params.patientId;
        const phone = req.body.phone?.trim();
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized",
            });
        }
        if (!patientId) {
            return res.status(400).json({
                success: false,
                message: "Patient ID is required",
            });
        }
        if (!phone) {
            return res.status(400).json({
                success: false,
                message: "Phone is required",
            });
        }
        await (0, patient_service_1.shareAccessService)(userId, patientId, phone);
        return res.json({
            success: true,
            message: "Access shared successfully",
        });
    }
    catch (error) {
        if (error instanceof Error) {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};
exports.shareAccessController = shareAccessController;
