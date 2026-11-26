import 'server-only'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth/session'
import type { HealthRecord, Patient } from '@/generated/prisma/client'
import { ACCESS_GRANTING_STATUSES } from '@/lib/appointments/policy'

export type PatientDTO = {
    id: String,
    name: String,
    lastSeen: string,
    healthRecords: HealthRecord[]
}

export async function listPatientsForDoctor(): Promise<PatientDTO[]> {
    const viewer = await requireRole('DOCTOR')

    const appointments = await db.appointment.findMany({
        where: { doctorId: viewer.userId, status: { in: [...ACCESS_GRANTING_STATUSES] } },
        orderBy: { appointmentDateTime: 'desc' },
        select: {
            appointmentDateTime: true,
            patient: { select: { id: true, firstName: true, lastName: true, healthRecords: true } },
        },
    })

    let values = []
    for (const a of appointments) {
        values.push({
            id: a.patient.id,
            name: `${a.patient.firstName} ${a.patient.lastName}`,
            lastSeen: a.appointmentDateTime.toISOString(),
            healthRecords: a.patient.healthRecords
        })
    }

    return values
}
