import 'server-only'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth/session'
import { ACCESS_GRANTING_STATUSES } from '@/lib/appointments/policy'
import type { HealthStatus } from '@/generated/prisma/client'

// Patient: their own recent readings, newest first.
export async function listMyRecentReadings(take = 5) {
    const viewer = await requireRole('PATIENT')
    return db.healthRecord.findMany({
        where: { patientId: viewer.userId },
        orderBy: { recordedAt: 'desc' },
        take,
        select: { id: true, systolic: true, diastolic: true, heartRate: true, temperature: true, status: true, recordedAt: true },
    })
}

// Doctor: linked patients, each with ONLY their latest status. Never the readings.
const RANK: Record<HealthStatus, number> = { Critical: 0, Warning: 1, Normal: 2 }

export async function listMyPatientsWithStatus() {
    const viewer = await requireRole('DOCTOR')

    const patients = await db.patient.findMany({
        where: {
            appointments: {
                some: { doctorId: viewer.userId, status: { in: [...ACCESS_GRANTING_STATUSES] } },
            },
        },
        select: {
            id: true, firstName: true, lastName: true,
            healthRecords: { orderBy: { recordedAt: 'desc' }, take: 1, select: { status: true, recordedAt: true } },
        },
    })

    return patients
        .map(p => ({ id: p.id, firstName: p.firstName, lastName: p.lastName, latest: p.healthRecords[0] ?? null }))
        .sort((a, b) => {
            const ra = a.latest ? RANK[a.latest.status] : 3          // no readings go last
            const rb = b.latest ? RANK[b.latest.status] : 3
            return ra - rb || (b.latest?.recordedAt.getTime() ?? 0) - (a.latest?.recordedAt.getTime() ?? 0)
        })
}
