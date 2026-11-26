import 'server-only'
import { db } from '@/lib/db'
import { requireViewer, requireRole, type Viewer } from '@/lib/auth/session'
import { ConflictError, ForbiddenError } from '@/lib/auth/guards'
import { Prisma, type AppointmentStatus } from '@/generated/prisma/client'
import { canTransition, isSlotStart, type Actor } from '@/lib/appointments/policy'
import { isWithinClinicHours } from '@/lib/appointments/hours'

export type BookingErrorCode =
    'PAST' | 'NOT_A_SLOT' | 'OUTSIDE_HOURS' | 'NO_SUCH_DOCTOR' | 'SLOT_TAKEN'

const BOOKABLE_DOCTOR = { user: { isActive: true } } satisfies Prisma.DoctorWhereInput

export class BookingError extends Error {
    constructor(public code: BookingErrorCode) { super(code) }
}

export async function listActiveDoctors() {
    await requireViewer()
    return db.doctor.findMany({
        where: BOOKABLE_DOCTOR,
        select: { id: true, firstName: true, lastName: true },
        orderBy: { lastName: 'asc' }
    })
}

export async function bookAppointment(input: {
    doctorId: string; appointmentDateTime: Date; reasonsForVisit: string
}) {
    const viewer = await requireRole('PATIENT')
    const when = input.appointmentDateTime

    if (when.getTime() <= Date.now()) throw new BookingError('PAST')
    if (!isSlotStart(when)) throw new BookingError('NOT_A_SLOT')
    if (!isWithinClinicHours(when)) throw new BookingError('OUTSIDE_HOURS')


    const doctor = await db.doctor.findFirst({
        where: { id: input.doctorId, ...BOOKABLE_DOCTOR },
        select: { id: true },
    })

    if (!doctor) throw new BookingError('NO_SUCH_DOCTOR')

    try {
        return await db.appointment.create({
            data: {
                patientId: viewer.userId,
                doctorId: doctor.id,
                appointmentDateTime: when,
                reasonsForVisit: input.reasonsForVisit,
                // status defaults to pending
            },
            select: { id: true, status: true, appointmentDateTime: true },
        })
    } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
            throw new BookingError('SLOT_TAKEN')
        }
        throw e
    }
}
// PATIENT: my appointments, every status, newest first (the page groups and filters them)
export async function listMyAppointments() {
    const viewer = await requireRole('PATIENT')
    return db.appointment.findMany({
        where: { patientId: viewer.userId },
        orderBy: { appointmentDateTime: 'desc' },
        take: 100,
        select: {
            id: true, appointmentDateTime: true, reasonsForVisit: true, status: true,
            doctor: { select: { firstName: true, lastName: true } },
        },
    })
}

// DOCTOR: requests addressed to me that are still live, soonest first
export async function listAppointmentsForDoctor() {
    const viewer = await requireRole('DOCTOR')
    return db.appointment.findMany({
        where: { doctorId: viewer.userId, status: { in: ['Pending', 'Confirmed'] } },
        orderBy: { appointmentDateTime: 'asc' },
        take: 100,
        select: {
            id: true, appointmentDateTime: true, reasonsForVisit: true, status: true,
            patient: { select: { id: true, firstName: true, lastName: true } },
        },
    })
}


function actorFor(viewer: Viewer, a: { doctorId: string; patientId: string }): Actor | null {
    if (viewer.role === 'DOCTOR' && viewer.userId === a.doctorId) return 'doctor'
    if (viewer.role === 'PATIENT' && viewer.userId === a.patientId) return 'patient'
    return null
}


async function transition(appointmentId: string, to: AppointmentStatus) {
    const viewer = await requireViewer()
    const appt = await db.appointment.findUnique({
        where: { id: appointmentId },
        select: { doctorId: true, patientId: true, status: true, appointmentDateTime: true },
    })

    const actor = appt ? actorFor(viewer, appt) : null
    if (!appt || !actor) throw new ForbiddenError()

    if (!canTransition(appt.status, to, actor)) throw new ConflictError()
    if (to === 'Completed' && appt.appointmentDateTime > new Date()) throw new ConflictError()

    const { count } = await db.appointment.updateMany({
        where: { id: appointmentId, status: appt.status },
        data: { status: to },
    })

    if (count === 0) throw new ConflictError()
}


export const confirmAppointment = (id: string) => transition(id, 'Confirmed')
export const completeAppointment = (id: string) => transition(id, 'Completed')
export const cancelAppointment = (id: string) => transition(id, 'Cancelled')
