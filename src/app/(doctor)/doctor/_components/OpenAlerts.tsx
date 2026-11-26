// src/app/(doctor)/doctor/_components/OpenAlerts.tsx
import { getAlerts } from './data'
import { Card, Empty } from '@/components/dashboard/Card'
import { Badge, severityTone } from '@/components/dashboard/Badge'

export async function OpenAlerts() {
  // The DAL already scopes alerts to this doctor's confirmed patients and orders
  // them Open first, then by severity.
  const open = (await getAlerts()).filter(a => a.status !== 'Resolved').slice(0, 5)

  return (
    <Card title="Open alerts" href="/doctor/alerts" linkLabel="Open alert queue">
      {open.length === 0 ? <Empty>No open alerts for your patients.</Empty> : (
        <ul className="space-y-2 text-sm">
          {open.map(a => (
            <li key={a.id} className="flex flex-wrap items-center gap-2">
              <Badge tone={severityTone[a.severity]}>{a.severity}</Badge>
              <strong>{a.patient.firstName} {a.patient.lastName}</strong>
              <span>{a.message}</span>
              <span className="text-gray-600">({a.status})</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
