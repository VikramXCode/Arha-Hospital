import { Request, Response, NextFunction } from "express";
import { prisma } from "../lib/prisma";
import { logger } from "../lib/logger";

const IDEMPOTENCY_TTL_HOURS = 24;


export interface RequestWithIdempotency extends Request {
  idempotencyKey?: string;
  idempotencyResponse?: { status: number; body: any };
}

export const idempotencyMiddleware = async (
  req: RequestWithIdempotency,
  res: Response,
  next: NextFunction
) => {
  const idempotencyKey = req.headers["idempotency-key"] as string;

  // Only apply to POST and PATCH requests
  if (!["POST", "PATCH"].includes(req.method)) {
    return next();
  }

  // Idempotency key is optional but recommended
  if (!idempotencyKey) {
    return next();
  }

  // Validate idempotency key format
  if (typeof idempotencyKey !== "string" || idempotencyKey.length < 1) {
    return res.status(400).json({
      success: false,
      message: "Invalid Idempotency-Key header format",
    });
  }

  try {
    // Skip if user not available (not authenticated yet)
    const user = (req as any).user;
    if (!user?.userId) {
      return next();
    }

    const userId = user.userId;
    // Use URL without query params as endpoint identifier
    const endpoint = req.url.split("?")[0];

    // Check if request has been processed before
    const existingRequest = await prisma.idempotencyRequest.findUnique({
      where: {
        idempotencyKey_userId_endpoint: {
          idempotencyKey,
          userId,
          endpoint,
        },
      },
    });

    if (existingRequest) {
      logger.info(
        {
          idempotencyKey,
          userId,
          endpoint,
          cachedStatus: existingRequest.responseStatus,
        },
        "Returning cached idempotent response"
      );

      return res.status(existingRequest.responseStatus).json(existingRequest.responseBody);
    }

    // Store idempotency key for this request
    req.idempotencyKey = idempotencyKey;

    // Intercept response methods and persist cache before sending.
    const originalJson = res.json.bind(res);
    const originalSend = res.send.bind(res);
    let responseCaptured = false;

    const persistResponse = async (statusCode: number, responseBody: any) => {
      if (responseCaptured) {
        return;
      }

      if (statusCode < 200 || statusCode >= 500) {
        return;
      }

      responseCaptured = true;

      await prisma.idempotencyRequest.upsert({
        where: {
          idempotencyKey_userId_endpoint: {
            idempotencyKey,
            userId,
            endpoint,
          },
        },
        update: {
          responseStatus: statusCode,
          responseBody,
          expiresAt: new Date(Date.now() + IDEMPOTENCY_TTL_HOURS * 60 * 60 * 1000),
        },
        create: {
          idempotencyKey,
          userId,
          endpoint,
          method: req.method,
          requestBody: req.body || {},
          responseStatus: statusCode,
          responseBody,
          expiresAt: new Date(Date.now() + IDEMPOTENCY_TTL_HOURS * 60 * 60 * 1000),
        },
      });
    };

    (res as any).json = async function (data: any) {
      try {
        await persistResponse(this.statusCode, data);
      } catch (err) {
        logger.error(
          {
            idempotencyKey,
            userId,
            endpoint,
            error: err instanceof Error ? err.message : String(err),
          },
          "Failed to store idempotency request"
        );
      }
      return originalJson(data);
    };

    (res as any).send = async function (data: any) {
      let bodyData = data;
      if (typeof data === "string") {
        try {
          bodyData = JSON.parse(data);
        } catch {
          bodyData = { raw: data };
        }
      }

      try {
        await persistResponse(this.statusCode, bodyData);
      } catch (err) {
        logger.error(
          {
            idempotencyKey,
            userId,
            endpoint,
            error: err instanceof Error ? err.message : String(err),
          },
          "Failed to store idempotency request"
        );
      }

      return originalSend(data);
    };

    next();
  } catch (error) {
    logger.error(
      {
        idempotencyKey,
        error: error instanceof Error ? error.message : String(error),
      },
      "Idempotency middleware error"
    );

    // Don't block requests if idempotency check fails
    next();
  }
};
