import 'server-only'
import { db } from '@/lib/db'
import type { Viewer } from './session'
import { ACCESS_GRANTING_STATUSES } from '@/lib/appointments/policy'

export class ForbiddenError extends Error {
    constructor(message = 'Not Authorized') {
        super(message)
        this.name = "ForbiddenError"
    }
}

export class ConflictError extends Error {
    constructor(message = "The resource changed. Reload and try again.") {
        super(message)
        this.name = "ConflictError"
    }
}

export async function doctorHasLinkToPatient(
    doctorId: string,
    patientId: string,
): Promise<boolean> {
    const link = await db.appointment.findFirst({
        where: { doctorId, patientId, status: { in: [...ACCESS_GRANTING_STATUSES] } },
        select: { id: true }
    })
    return link !== null
}

export async function assertCanViewPatientRecords(
    viewer: Viewer,
    patientId: string,
): Promise<void> {
    if (viewer.role === 'PATIENT') {
        if (viewer.userId === patientId) return
        throw new ForbiddenError()
    }

    if (viewer.role === 'ADMIN') return

    if (viewer.role === 'DOCTOR') {
        if (await doctorHasLinkToPatient(viewer.userId, patientId)) return
        throw new ForbiddenError()
    }

    throw new ForbiddenError()
}


export async function assertCanManageAlert(viewer: Viewer, alertId: string): Promise<void> {
    if (viewer.role !== 'DOCTOR') throw new ForbiddenError()

    const alert = await db.alert.findUnique({
        where: { id: alertId },
        select: { patientId: true },
    })

    if (!alert) throw new ForbiddenError()

    if (!(await doctorHasLinkToPatient(viewer.userId, alert.patientId))) {
        throw new ForbiddenError()
    }
}
