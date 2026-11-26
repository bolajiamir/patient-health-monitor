import { listMyAppointments } from '@/lib/data/appointments'
import { canTransition } from '@/lib/appointments/policy'
import { Card, Empty } from '@/components/dashboard/Card'
import { Badge, appointmentTone } from '@/components/dashboard/Badge'
import { ConfirmButton } from '@/components/forms/ConfirmButton'
import { LocalTime } from '@/components/LocalTime'
import { cancelMyAppointmentAction } from './actions'

type Appt = Awaited<ReturnType<typeof listMyAppointments>>[number]

function Row({ a, cancellable }: { a: Appt; cancellable: boolean }) {
    return (
        <li className="space-y-1 border-t pt-3 text-sm first:border-t-0 first:pt-0">
            <div className="flex flex-wrap items-center gap-2">
                <LocalTime iso={a.appointmentDateTime.toISOString()} />
                <span>Dr {a.doctor.firstName} {a.doctor.lastName}</span>
                <Badge tone={appointmentTone[a.status]}>{a.status}</Badge>
            </div>
            <p className="text-gray-700">{a.reasonsForVisit}</p>
            {a.status === 'Pending' && a.appointmentDateTime >= new Date() && (
                <p className="text-gray-600">Waiting for the doctor to confirm.</p>
            )}
            {cancellable && canTransition(a.status, 'Cancelled', 'patient') && (
                <form action={cancelMyAppointmentAction}>
                    <input type="hidden" name="appointmentId" value={a.id} />
                    <ConfirmButton
                        message="Cancel this appointment? This cannot be undone."
                        pendingLabel="Cancelling…"
                    >
                        Cancel appointment
                    </ConfirmButton>
                </form>
            )}
        </li>
    )
}

export async function AppointmentsList() {
    const all = await listMyAppointments()          // newest first, from the DAL
    const now = new Date()                           // after the await, as Next requires

    const upcoming = all
        .filter(a => (a.status === 'Pending' || a.status === 'Confirmed') && a.appointmentDateTime >= now)
        .sort((x, y) => x.appointmentDateTime.getTime() - y.appointmentDateTime.getTime())
    const history = all.filter(a => !upcoming.includes(a))

    return (
        <Card title="Your appointments">
            <section aria-labelledby="upcoming-h" className="space-y-3">
                <h3 id="upcoming-h" className="text-sm font-semibold">Upcoming</h3>
                {upcoming.length === 0 ? (
                    <Empty>Nothing upcoming. Use the form to request an appointment.</Empty>
                ) : (
                    <ul className="space-y-3">{upcoming.map(a => <Row key={a.id} a={a} cancellable />)}</ul>
                )}
            </section>

            <section aria-labelledby="history-h" className="space-y-3">
                <h3 id="history-h" className="text-sm font-semibold">Past and cancelled</h3>
                {history.length === 0 ? (
                    <Empty>No past appointments yet.</Empty>
                ) : (
                    <ul className="space-y-3">{history.map(a => <Row key={a.id} a={a} cancellable={false} />)}</ul>
                )}
            </section>
        </Card>
    )
}
