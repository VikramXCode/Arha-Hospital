import { Request, Response } from "express";
import { getDailyReportService } from "./reports.service";

export const getDailyReportController = async (_req: Request, res: Response) => {
  try {
    const data = await getDailyReportService();

    return res.json({
      success: true,
      data,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : "Internal server error",
    });
  }
};