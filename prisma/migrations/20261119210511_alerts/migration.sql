/*
  Warnings:

  - You are about to drop the `Alert` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "AlertSource" AS ENUM ('PatientReported', 'AutoCritical');

-- DropForeignKey
ALTER TABLE "Alert" DROP CONSTRAINT "Alert_handled_by_id_fkey";

-- DropForeignKey
ALTER TABLE "Alert" DROP CONSTRAINT "Alert_pateint_id_fkey";

-- DropTable
DROP TABLE "Alert";

-- CreateTable
CREATE TABLE "alerts" (
    "id" UUID NOT NULL,
    "patient_id" UUID NOT NULL,
    "message" TEXT NOT NULL,
    "severity" "AlertSeverity" NOT NULL DEFAULT 'Medium',
    "status" "AlertStatus" NOT NULL DEFAULT 'Open',
    "source" "AlertSource" NOT NULL DEFAULT 'PatientReported',
    "health_record_id" UUID,
    "occurence_count" INTEGER NOT NULL DEFAULT 1,
    "last_occured_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "handled_by_id" UUID,
    "handled_at" TIMESTAMP(3),
    "resolved_at" TIMESTAMP(3),

    CONSTRAINT "alerts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "alerts_health_record_id_key" ON "alerts"("health_record_id");

-- CreateIndex
CREATE INDEX "alerts_patient_id_status_idx" ON "alerts"("patient_id", "status");

-- CreateIndex
CREATE INDEX "alerts_status_created_at_idx" ON "alerts"("status", "created_at");

-- AddForeignKey
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patients"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_handled_by_id_fkey" FOREIGN KEY ("handled_by_id") REFERENCES "doctors"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_health_record_id_fkey" FOREIGN KEY ("health_record_id") REFERENCES "health_records"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- At most one unresolved automatic alert per patient.
CREATE UNIQUE INDEX alerts_one_unresolved_auto_per_patient
  ON alerts (patient_id)
  WHERE source = 'AutoCritical' AND status <> 'Resolved';
