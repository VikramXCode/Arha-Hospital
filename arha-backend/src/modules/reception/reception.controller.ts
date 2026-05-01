import { Request, Response } from "express";
import * as service from "./reception.service";

export const getSummary = async (_req: Request, res: Response) => {
  const data = await service.getSummary();
  res.json(data);
};

export const getPending = async (_req: Request, res: Response) => {
  const data = await service.listPendingTokens();
  res.json(data);
};

export const postApprove = async (req: Request, res: Response) => {
  const id = String(req.params.id);
  const ok = await service.approveToken(id);
  if (!ok) return res.status(404).json({ message: "Not found" });
  res.json({ success: true });
};
