// src/app/(patient)/patient/_components/UpcomingAppointments.tsx
import { listMyAppointments } from '@/lib/data/appointments'
import { Card, Empty } from '@/components/dashboard/Card'
import { Badge, appointmentTone } from '@/components/dashboard/Badge'
import { LocalTime } from '@/components/LocalTime'

export async function UpcomingAppointments() {
  const all = await listMyAppointments()
  const now = new Date()
  const upcoming = all
    .filter(a => (a.status === 'Pending' || a.status === 'Confirmed') && a.appointmentDateTime >= now)
    .sort((a, b) => a.appointmentDateTime.getTime() - b.appointmentDateTime.getTime())
    .slice(0, 5)

  return (
    <Card title="Upcoming appointments" href="/patient/appointments" linkLabel="Book or manage">
      {upcoming.length === 0 ? (
        <Empty>Nothing booked yet. Request an appointment to get started.</Empty>
      ) : (
        <ul className="space-y-2">
          {upcoming.map(a => (
            <li key={a.id} className="flex flex-wrap items-center gap-2 text-sm">
              <LocalTime iso={a.appointmentDateTime.toISOString()} />
              <span>Dr {a.doctor.firstName} {a.doctor.lastName}</span>
              <Badge tone={appointmentTone[a.status]}>{a.status}</Badge>
              {a.status === 'Pending' && <span className="text-gray-600">awaiting the doctor's confirmation</span>}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
