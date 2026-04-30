"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAuditLog = void 0;
const prisma_1 = require("./prisma");
const createAuditLog = async ({ userId, action, entity, entityId, metadata, tx, }) => {
    const client = tx ?? prisma_1.prisma;
    await client.auditLog.create({
        data: {
            userId,
            action,
            entity,
            entityId,
            metadata,
        },
    });
};
exports.createAuditLog = createAuditLog;
