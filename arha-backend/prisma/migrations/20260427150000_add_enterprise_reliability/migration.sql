-- Add version field to appointments for optimistic locking
ALTER TABLE "Appointment" ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1;

-- Create idempotency request table for duplicate prevention
CREATE TABLE "IdempotencyRequest" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "idempotencyKey" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "endpoint" TEXT NOT NULL,
  "method" TEXT NOT NULL,
  "requestBody" JSONB NOT NULL,
  "responseStatus" INTEGER NOT NULL,
  "responseBody" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expiresAt" TIMESTAMP(3) NOT NULL
);

-- Index for fast lookup by idempotency key and user
CREATE UNIQUE INDEX "IdempotencyRequest_idempotencyKey_userId_endpoint_key" ON "IdempotencyRequest"("idempotencyKey", "userId", "endpoint");
CREATE INDEX "IdempotencyRequest_expiresAt_idx" ON "IdempotencyRequest"("expiresAt");
