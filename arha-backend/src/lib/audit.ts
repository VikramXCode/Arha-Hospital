import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

type AuditParams = {
  userId?: string;
  action: string;
  entity: string;
  entityId: string;
  metadata?: Prisma.InputJsonValue;
  tx?: Prisma.TransactionClient;
};

export const createAuditLog = async ({
  userId,
  action,
  entity,
  entityId,
  metadata,
  tx,
}: AuditParams) => {
  const client = tx ?? prisma;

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