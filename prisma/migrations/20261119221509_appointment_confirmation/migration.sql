/*
  Warnings:

  - The values [Booked] on the enum `AppointmentStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "AppointmentStatus_new" AS ENUM ('Pending', 'Confirmed', 'Completed', 'Cancelled');
ALTER TABLE "public"."appointments" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "appointments" ALTER COLUMN "status" TYPE "AppointmentStatus_new" USING ("status"::text::"AppointmentStatus_new");
ALTER TYPE "AppointmentStatus" RENAME TO "AppointmentStatus_old";
ALTER TYPE "AppointmentStatus_new" RENAME TO "AppointmentStatus";
DROP TYPE "public"."AppointmentStatus_old";
ALTER TABLE "appointments" ALTER COLUMN "status" SET DEFAULT 'Pending';
COMMIT;

-- AlterTable
ALTER TABLE "appointments" ALTER COLUMN "status" SET DEFAULT 'Pending';

-- Keep existing rows: Booked becomes Pending, and Confirmed is added.
-- -- Rename Booked -> Pending only if it hasn't been renamed already.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid
    WHERE t.typname = 'AppointmentStatus' AND e.enumlabel = 'Booked'
  ) THEN
    ALTER TYPE "AppointmentStatus" RENAME VALUE 'Booked' TO 'Pending';
  END IF;
END $$;

ALTER TYPE "AppointmentStatus" ADD VALUE IF NOT EXISTS 'Confirmed' BEFORE 'Completed';

-- One non-cancelled appointment per doctor per slot.
CREATE UNIQUE INDEX IF NOT EXISTS appointments_one_active_per_doctor_slot
  ON appointments (doctor_id, appointment_datetime)
  WHERE status <> 'Cancelled';

