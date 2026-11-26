import Link from 'next/link'
import { listAppointmentsForDoctor } from '@/lib/data/appointments'
import { ACCESS_GRANTING_STATUSES, canTransition } from '@/lib/appointments/policy'
import { Card, Empty } from '@/components/dashboard/Card'
import { Badge, appointmentTone } from '@/components/dashboard/Badge'
import { SubmitButton } from '@/components/forms/SubmitButton'
import { ConfirmButton } from '@/components/forms/ConfirmButton'
import { LocalTime } from '@/components/LocalTime'
import { confirmAppointmentAction, completeAppointmentAction, cancelAppointmentAction } from './actions'

type Appt = Awaited<ReturnType<typeof listAppointmentsForDoctor>>[number]

function Row({ a, now }: { a: Appt; now: Date }) {
    const future = a.appointmentDateTime >= now

    // The same transition table the server enforces decides which buttons appear.
    const canConfirm = future && canTransition(a.status, 'Confirmed', 'doctor')
    const canComplete = !future && canTransition(a.status, 'Completed', 'doctor')
    const canCancel = canTransition(a.status, 'Cancelled', 'doctor')
    const hasAccess = (ACCESS_GRANTING_STATUSES as readonly string[]).includes(a.status)

    return (
        <li className="space-y-2 border-t pt-3 text-sm first:border-t-0 first:pt-0">
            <div className="flex flex-wrap items-center gap-2">
                <LocalTime iso={a.appointmentDateTime.toISOString()} />
                <strong>{a.patient.firstName} {a.patient.lastName}</strong>
                <Badge tone={appointmentTone[a.status]}>{a.status}</Badge>
            </div>

            <p className="text-gray-700">{a.reasonsForVisit}</p>

            <div className="flex flex-wrap items-center gap-4">
                {hasAccess ? (
                    <Link className="underline" href={`/doctor/patients/${a.patient.id}`}>View records</Link>
                ) : (
                    <span className="text-gray-600">Records become visible once you confirm.</span>
                )}

                {canConfirm && (
                    <form action={confirmAppointmentAction}>
                        <input type="hidden" name="appointmentId" value={a.id} />
                        <SubmitButton variant="link" pendingLabel="Confirming…">Confirm</SubmitButton>
                    </form>
                )}
                {canComplete && (
                    <form action={completeAppointmentAction}>
                        <input type="hidden" name="appointmentId" value={a.id} />
                        <SubmitButton variant="link" pendingLabel="Saving…">Mark completed</SubmitButton>
                    </form>
                )}
                {canCancel && (
                    <form action={cancelAppointmentAction}>
                        <input type="hidden" name="appointmentId" value={a.id} />
                        <ConfirmButton
                            message={a.status === 'Pending'
                                ? 'Decline this request? This cannot be undone.'
                                : 'Cancel this appointment? The patient will be told, and your access to their records ends.'}
                            pendingLabel="Working…"
                        >
                            {a.status === 'Pending' ? 'Decline' : 'Cancel'}
                        </ConfirmButton>
                    </form>
                )}
            </div>
        </li>
    )
}

function Section({ title, empty, rows, now }: { title: string; empty: string; rows: Appt[]; now: Date }) {
    return (
        <Card title={title}>
            {rows.length === 0
                ? <Empty>{empty}</Empty>
                : <ul className="space-y-3">{rows.map(a => <Row key={a.id} a={a} now={now} />)}</ul>}
        </Card>
    )
}

export async function AppointmentSections() {
    const all = await listAppointmentsForDoctor()   // Pending and Confirmed, soonest first
    const now = new Date()                           // after the await

    const requests = all.filter(a => a.status === 'Pending' && a.appointmentDateTime >= now)
    const upcoming = all.filter(a => a.status === 'Confirmed' && a.appointmentDateTime >= now)
    const pastOpen = all.filter(a => a.appointmentDateTime < now)

    return (
        <div className="space-y-4">
            <Section title="Requests" rows={requests} now={now} empty="No requests waiting for an answer." />
            <Section title="Upcoming" rows={upcoming} now={now} empty="No confirmed appointments ahead." />
            {pastOpen.length > 0 && (
                <Section title="Past, still open" rows={pastOpen} now={now} empty="" />
            )}
        </div>
    )
}
