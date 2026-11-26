// src/app/(doctor)/doctor/_components/PendingRequests.tsx
import { getAppointments } from './data'
import { Card, Empty } from '@/components/dashboard/Card'
import { LocalTime } from '@/components/LocalTime'
import { confirmAppointmentAction, cancelAppointmentAction } from '../appointments/actions'
import { SubmitButton } from '@/components/forms/SubmitButton'
import { ConfirmButton } from '@/components/forms/ConfirmButton'

export async function PendingRequests() {
    const pending = (await getAppointments()).filter(a => a.status === 'Pending').slice(0, 5)

    return (
        <Card title="Appointment requests" href="/doctor/appointments">
            {pending.length === 0 ? <Empty>No requests waiting.</Empty> : (
                <ul className="space-y-3">
                    {pending.map(a => (
                        <li key={a.id} className="text-sm space-y-1">
                            <div className="flex flex-wrap gap-2">
                                <LocalTime iso={a.appointmentDateTime.toISOString()} />
                                <strong>{a.patient.firstName} {a.patient.lastName}</strong>
                            </div>
                            <p className="text-gray-700">{a.reasonsForVisit}</p>
                            <div className="flex gap-3">
                                <form action={confirmAppointmentAction}>
                                    <input type="hidden" name="appointmentId" value={a.id} />
                                    <SubmitButton variant="link" pendingLabel="Confirming...">Confirm</SubmitButton>
                                </form>
                                <form action={cancelAppointmentAction}>
                                    <input type="hidden" name="appointmentId" value={a.id} />
                                    <ConfirmButton message="Decline this request? This cannot be undone." pendingLabel="Declining...">
                                        Decline
                                    </ConfirmButton>
                                </form>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    )
}
