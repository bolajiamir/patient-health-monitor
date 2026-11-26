import 'server-only'
import { db } from '@/lib/db'
import { requireViewer, requireRole } from '@/lib/auth/session'
import { assertCanManageAlert, ConflictError, ForbiddenError } from '@/lib/auth/guards'
import { ACCESS_GRANTING_STATUSES } from '../appointments/policy'
import type { AlertSeverity, Prisma } from '@/generated/prisma/client'


export type RaiseAlertInput = { message: string; severity: AlertSeverity }

export const AUTO_CRITICAL_MESSAGE = 'Critical vitals reading recorded.'


// Patient-Side Alerts
export async function raiseAlert(input: RaiseAlertInput) {
    const viewer = await requireViewer()
    if (viewer.role !== 'PATIENT') throw new ForbiddenError()

    return db.alert.create({
        data: {
            patientId: viewer.userId,
            message: input.message,
            severity: input.severity,
        },
        select: { id: true, severity: true, status: true }
    })
}

export async function listMyAlerts() {
    const viewer = await requireRole('PATIENT')

    return db.alert.findMany({
        where: { patientId: viewer.userId },
        orderBy: { createdAt: 'desc' },
        take: 100,
        select: {
            id: true, message: true, severity: true, status: true,
            createdAt: true, resolvedAt: true,
            handledBy: { select: { firstName: true, lastName: true } }
        },
    })
}

// Doctor-Side Alerts

export async function listAlertsForDoctor() {
    const viewer = await requireRole('DOCTOR')

    return db.alert.findMany({
        where: {
            patient: {
                appointments: {
                    some: { doctorId: viewer.userId, status: { in: [...ACCESS_GRANTING_STATUSES] } },
                },
            },
        },
        orderBy: [
            { status: 'asc' },
            { severity: 'desc' },
            { createdAt: 'desc' }
        ],
        take: 100,
        select: {
            id: true, message: true, severity: true, status: true,
            createdAt: true, handledAt: true,
            patient: { select: { id: true, firstName: true, lastName: true } },
            handledBy: { select: { firstName: true, lastName: true } },
        }
    })
}

export async function acknowledgeAlert(alertId: string) {
    const viewer = await requireRole('DOCTOR')
    await assertCanManageAlert(viewer, alertId)

    const { count } = await db.alert.updateMany({
        where: { id: alertId, status: 'Open' },
        data: {
            status: 'Acknowledged',
            handledById: viewer.userId,
            handledAt: new Date(),
        },
    })

    if (count === 0) throw new ConflictError('This alert is no longer open')
}

export async function resolveAlert(alertId: string) {
    const viewer = await requireRole('DOCTOR')
    assertCanManageAlert(viewer, alertId)

    const { count } = await db.alert.updateMany({
        where: { id: alertId, status: { in: ['Open', 'Acknowledged'] } },
        data: {
            status: 'Resolved',
            handledById: viewer.userId,
            handledAt: new Date(),
            resolvedAt: new Date(),
        },
    })

    if (count === 0) throw new ConflictError('This alert has already been resoled')
}


export async function raiseOrCoalasceCriticalAlert(
    tx: Prisma.TransactionClient,
    patientId: string,
    healthRecordId: string,
) {
    await tx.$executeRaw`
    INSERT INTO alerts (id, patient_id, message, severity, source, health_record_id)
    VALUES (gen_random_uuid(), ${patientId}::uuid, ${AUTO_CRITICAL_MESSAGE},
            'Critical', 'AutoCritical', ${healthRecordId}::uuid)
    ON CONFLICT (patient_id) WHERE source = 'AutoCritical' AND status <> 'Resolved'
    DO UPDATE SET occurence_count = alerts.occurence_count + 1,
                  last_occured_at = now() AT TIME ZONE 'UTC'
`
}
