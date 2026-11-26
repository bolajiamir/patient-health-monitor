import 'server-only'
import { db } from '@/lib/db'
import { requireViewer } from '@/lib/auth/session'
import { assertCanViewPatientRecords } from '@/lib/auth/guards'
import type { HealthStatus } from '@/generated/prisma/client'
import { recordAccess } from './audit'


export type HealthRecordDTO = {
    id: string,
    systolic: number,
    diastolic: number,
    heartRate: number,
    temperature: number,
    recordedAt: string,
    status: HealthStatus
}

export async function listHealthRecords(patientId: string):
    Promise<HealthRecordDTO[]> {
    const viewer = await requireViewer()

    await assertCanViewPatientRecords(viewer, patientId)

    if (viewer.userId !== patientId) {
        await recordAccess(viewer, 'RecordsViewed', patientId)
    }
    const rows = await db.healthRecord.findMany({
        where: { patientId },
        orderBy: { recordedAt: 'desc' },
        take: 200,
        select: {
            id: true, systolic: true, diastolic: true, heartRate: true,
            temperature: true, recordedAt: true, status: true
        },
    })

    return rows.map((r) => ({ ...r, recordedAt: r.recordedAt.toISOString() }))
}

export async function getPatientSummary(patientId: string) {
    const viewer = await requireViewer()
    await assertCanViewPatientRecords(viewer, patientId)   // same guard as the records
    return db.patient.findUnique({
        where: { id: patientId },
        select: { id: true, firstName: true, lastName: true },
    })
}

