import { Request, Response } from "express";
import {
  createPatientService,
  getMyPatientsService,
  shareAccessService,
} from "./patient.service";

type CreatePatientBody = {
  name?: string;
  dob?: string;
  gender?: string;
  relation?: string;
};

type ShareAccessBody = {
  phone?: string;
};

export const createPatientController = async (
  req: Request<{}, {}, CreatePatientBody>,
  res: Response
) => {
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

    const data = await createPatientService(userId, {
      name,
      dob: req.body.dob?.trim(),
      gender: req.body.gender?.trim(),
      relation: req.body.relation?.trim(),
    });

    return res.json({
      success: true,
      data,
    });
  } catch (error) {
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

export const getMyPatientsController = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const patients = await getMyPatientsService(userId);

    return res.json({
      success: true,
      data: patients,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const shareAccessController = async (
  req: Request<{ patientId: string }, {}, ShareAccessBody>,
  res: Response
) => {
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

    await shareAccessService(userId, patientId, phone);

    return res.json({
      success: true,
      message: "Access shared successfully",
    });
  } catch (error) {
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