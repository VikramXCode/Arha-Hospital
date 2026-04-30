"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const prisma_1 = require("../../lib/prisma");
const router = (0, express_1.Router)();
router.get("/", async (_req, res) => {
    let database = "connected";
    try {
        await prisma_1.prisma.$queryRaw `SELECT 1`;
    }
    catch {
        database = "disconnected";
    }
    return res.status(database === "connected" ? 200 : 503).json({
        status: "ok",
        uptime: Math.floor(process.uptime()),
        database,
    });
});
exports.default = router;
