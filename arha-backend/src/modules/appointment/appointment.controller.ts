import { Request, Response } from "express";
import {
  createAppointmentService,
  completeConsultationService,
  confirmAppointmentService,
  getAppointmentStatusService,
  getDoctorSummaryService,
  getQueueService,
  holdConsultationService,
  markArrivedService,
  markReportReadyService,
  resumeConsultationService,
  setPriorityOverrideService,
  startConsultationService,
} from "./appointment.service";
import { emitQueueNext, emitQueueUpdate } from "./appointment.socket";

const formatDateForQueue = (date: Date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

type ConfirmBody = {
  doctorId?: string;
  startTime?: string;
};

type PriorityBody = {
  priority?: number | null;
};

type CreateAppointmentBody = {
  patientId?: string;
  hospitalId?: string;
  preferredTime?: "MORNING" | "AFTERNOON" | "EVENING";
  date?: string;
  description?: string;
};

export const createAppointmentController = async (
  req: Request<{}, {}, CreateAppointmentBody>,
  res: Response
) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const patientId = req.body.patientId?.trim();
    const hospitalId = req.body.hospitalId?.trim();
    const preferredTime = req.body.preferredTime;
    const date = req.body.date?.trim();

    if (!patientId || !hospitalId || !preferredTime || !date) {
      return res.status(400).json({
        success: false,
        message: "Patient ID, hospital ID, preferred time, and date are required",
      });
    }

    const data = await createAppointmentService(
      {
        patientId,
        hospitalId,
        preferredTime,
        date,
        description: req.body.description,
      },
      {
        userId: user.userId,
        role: user.role,
      }
    );

    return res.status(201).json({
      success: true,
      data,
    });
  } catch (error) {
    if (error instanceof Error) {
      const statusCode = error.message === "Forbidden" ? 403 : 400;

      return res.status(statusCode).json({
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

export const getAppointmentStatusController = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const data = await getAppointmentStatusService(req.params.id, {
      userId: user.userId,
      role: user.role,
    });

    return res.json({
      success: true,
      data,
    });
  } catch (error) {
    return res.status(error instanceof Error && error.message === "Forbidden" ? 403 : 400).json({
      success: false,
      message: error instanceof Error ? error.message : "Unable to fetch appointment status",
    });
  }
};

export const getDoctorSummaryController = async (
  req: Request<{}, {}, {}, { doctorId?: string }>,
  res: Response
) => {
  try {
    const doctorId = req.query.doctorId?.trim();

    if (!doctorId) {
      return res.status(400).json({
        success: false,
        message: "Doctor ID is required",
      });
    }

    const data = await getDoctorSummaryService(doctorId);

    return res.json({
      success: true,
      data,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Unable to fetch doctor summary",
    });
  }
};

export const confirmAppointmentController = async (
  req: Request<{ id: string }, {}, ConfirmBody>,
  res: Response
) => {
  try {
    const doctorId = req.body.doctorId?.trim();
    const startTime = req.body.startTime?.trim();

    if (!doctorId || !startTime) {
      return res.status(400).json({
        success: false,
        message: "Doctor ID and start time are required",
      });
    }

    const data = await confirmAppointmentService(req.params.id, {
      doctorId,
      startTime,
    });

    if (data.doctorId) {
      await emitQueueUpdate(data.doctorId, formatDateForQueue(data.date));
    }

    return res.json({
      success: true,
      data,
    });
  } catch (error) {
    if (error instanceof Error) {
      const isConflictError = error.message === "Already confirmed or invalid state";
      return res.status(isConflictError ? 409 : 400).json({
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

export const markArrivedController = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await markArrivedService(req.params.id);

    if (data.doctorId) {
      await emitQueueUpdate(data.doctorId, formatDateForQueue(data.date));
    }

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

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const getQueueController = async (
  req: Request<{}, {}, {}, { doctorId?: string; date?: string }>,
  res: Response
) => {
  try {
    const doctorId = req.query.doctorId?.trim();
    const date = req.query.date?.trim();

    if (!doctorId || !date) {
      return res.status(400).json({
        success: false,
        message: "Doctor ID and date are required",
      });
    }

    const data = await getQueueService(doctorId, date);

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

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const startAppointmentController = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await startConsultationService(req.params.id);

    if (data.doctorId) {
      await emitQueueNext(data.doctorId, formatDateForQueue(data.date));
    }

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

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const holdAppointmentController = async (req: Request<{ id: string }>, res: Response) => {
  try {
    const data = await holdConsultationService(req.params.id);

    if (data.doctorId) {
      await emitQueueUpdate(data.doctorId, formatDateForQueue(data.date));
    }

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

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const markReportReadyController = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const data = await markReportReadyService(req.params.id);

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

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const resumeAppointmentController = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const data = await resumeConsultationService(req.params.id);

    if (data.doctorId) {
      await emitQueueUpdate(data.doctorId, formatDateForQueue(data.date));
    }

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

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const completeAppointmentController = async (
  req: Request<{ id: string }>,
  res: Response
) => {
  try {
    const data = await completeConsultationService(req.params.id);

    if (data.doctorId) {
      await emitQueueUpdate(data.doctorId, formatDateForQueue(data.date));
    }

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

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

export const setPriorityOverrideController = async (
  req: Request<{ id: string }, {}, PriorityBody>,
  res: Response
) => {
  try {
    if (!Object.prototype.hasOwnProperty.call(req.body, "priority")) {
      return res.status(400).json({
        success: false,
        message: "Priority is required",
      });
    }

    const priority = req.body.priority ?? null;
    const data = await setPriorityOverrideService(req.params.id, priority);

    if (data.doctorId) {
      await emitQueueUpdate(data.doctorId, formatDateForQueue(data.date));
    }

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

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};