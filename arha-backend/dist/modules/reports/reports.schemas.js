"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dailyReportSchema = void 0;
const zod_1 = require("zod");
exports.dailyReportSchema = zod_1.z.object({
    params: zod_1.z.object({}).optional(),
    query: zod_1.z.object({}).optional(),
    body: zod_1.z.object({}).optional(),
});
