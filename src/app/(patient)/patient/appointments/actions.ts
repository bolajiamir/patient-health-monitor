'use server'

import { revalidatePath } from 'next/cache'
import { bookAppointmentsSchema } from '@/lib/validation/appointments'
import { bookAppointment, cancelAppointment, BookingError, type BookingErrorCode } from '@/lib/data/appointments'
import { ConflictError, ForbiddenError } from '@/lib/auth/guards'

export type BookState = {
    ok: boolean;
    fieldErrors?: Record<string, string[]>;
    formError?: string
    values?: { doctorId: string; appointmentLocal: string; reasonsForVisit: string }
}

function echo(formData: FormData) {
    return {
        doctorId: String(formData.get('doctorId') ?? ''),
        appointmentLocal: String(formData.get('appointmentLocal') ?? ''),
        reasonsForVisit: String(formData.get('reasonsForVisit') ?? ''),
    }
}

const MESSAGES: Record<BookingErrorCode, string> = {
    PAST: 'Choose a time in the future',
    NOT_A_SLOT: 'Appointments start every 30 minutes (on the hour or half hour)',
    OUTSIDE_HOURS: 'That time is outside clinic hours',
    NO_SUCH_DOCTOR: 'That doctor is not available',
    SLOT_TAKEN: 'That slot was just taken. Please pick another.'
}

export async function bookAppointmentAction(_prev: BookState, formData: FormData):
    Promise<BookState> {
    const parsed = bookAppointmentsSchema.safeParse(Object.fromEntries(formData))
    if (!parsed.success) {
        const fieldErrors: Record<string, string[]> = {}
        for (const issue of parsed.error.issues) {
            const key = issue.path.length ? String(issue.path[0]) : 'form'
                ; (fieldErrors[key] ??= []).push(issue.message)
        }
        return { ok: false, fieldErrors, values: echo(formData) }
    }
    try {
        await bookAppointment(parsed.data)
        revalidatePath('/patient/appointments')
        return { ok: true }
    } catch (e) {
        if (e instanceof BookingError) return { ok: false, formError: MESSAGES[e.code], values: echo(formData) }
        if (e instanceof ForbiddenError) return { ok: false, formError: 'Only patients can book', values: echo(formData) }
        console.error(e)
        return { ok: false, formError: 'Something went wrong', values: echo(formData) }
    }
}

export async function cancelMyAppointmentAction(formData: FormData) {
    const id = String(formData.get('appointmentId') ?? '')
    try { await cancelAppointment(id) }
    catch (e) { if (!(e instanceof ForbiddenError || e instanceof ConflictError)) throw e }
    revalidatePath('/patient/appointments')
}
