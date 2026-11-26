// src/app/(doctor)/doctor/_components/UpcomingConfirmed.tsx
import { getAppointments } from './data'
import { Card, Empty } from '@/components/dashboard/Card'
import { LocalTime } from '@/components/LocalTime'

export async function UpcomingConfirmed() {
    const appointments = await getAppointments()
    const now = new Date()
    const rows = appointments
        .filter(a => a.status === 'Confirmed' && a.appointmentDateTime >= now)
        .slice(0, 5)   // the DAL already orders soonest-first

    return (
        <Card title="Upcoming appointments" href="/doctor/appointments">
            {rows.length === 0 ? <Empty>No confirmed appointments ahead.</Empty> : (
                <ul className="space-y-2 text-sm">
                    {rows.map(a => (
                        <li key={a.id} className="flex flex-wrap gap-2">
                            <LocalTime iso={a.appointmentDateTime.toISOString()} />
                            {/* Confirmed means access exists, so linking to the records page is allowed. */}
                            <a className="underline" href={`/doctor/patients/${a.patient.id}`}>
                                {a.patient.firstName} {a.patient.lastName}
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </Card>
    )
}
