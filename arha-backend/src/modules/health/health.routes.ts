import { Router } from "express";
import { prisma } from "../../lib/prisma";

const router = Router();

router.get("/", async (_req, res) => {
  let database: "connected" | "disconnected" = "connected";

  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    database = "disconnected";
  }

  return res.status(database === "connected" ? 200 : 503).json({
    status: "ok",
    uptime: Math.floor(process.uptime()),
    database,
  });
});

export default router;
