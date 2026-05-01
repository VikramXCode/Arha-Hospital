-- Add priorityOverride column to Appointment table
ALTER TABLE "Appointment" ADD COLUMN "priorityOverride" INTEGER;
-- Add isNoShow column to Appointment table
ALTER TABLE "Appointment" ADD COLUMN "isNoShow" BOOLEAN NOT NULL DEFAULT false;
