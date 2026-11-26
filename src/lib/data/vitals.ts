import 'server-only'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth/session'
import { deriveHealthStatus, type VitalsReading } from '@/lib/clinical/status'
import type { VitalsInput } from '@/lib/validation/vitals'
import type { HealthStatus } from '@/generated/prisma'
import { raiseOrCoalasceCriticalAlert } from '@/lib/data/alerts'

// export type RecordVitalsInput = VitalsReading & {recordedAt?: Date | undefined}

export async function createHealthRecordForSelf(input: VitalsInput) {
    const viewer = await requireRole('PATIENT')

    const status: HealthStatus = deriveHealthStatus(input)

    const reading = {
        systolic: input.systolic,
        diastolic: input.diastolic,
        heartRate: input.heartRate,
        temperature: input.temperature,
    }
    return db.$transaction(async tx => {
        const record = await tx.healthRecord.create({
            data: {
                patientId: viewer.userId,
                ...reading,
                recordedAt: input.recordedAt ?? new Date(),
                status: status,
            },
            select: { id: true, status: true },
        })

        if (record.status === 'Critical') {
            await raiseOrCoalasceCriticalAlert(tx, viewer.userId, record.id)
        }

        return record

    })
}

export async function listMyRecentReadings(count: number) {
    const viewer = await requireRole('PATIENT')

    let record = await db.healthRecord.findMany({
        take: count,
        select: { id: true, diastolic: true, systolic: true, temperature: true, heartRate: true, recordedAt: true, status: true },
        orderBy: { recordedAt: 'desc' },
        where: { id: viewer.userId },

    })

    let rx = record.map((r) => { return { ...r, recordedAt: r.recordedAt.toISOString() } })
    return rx
}
