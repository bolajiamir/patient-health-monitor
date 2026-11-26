// src/app/(patient)/patient/_components/MyOpenAlerts.tsx
import { listMyAlerts } from '@/lib/data/alerts'      // use the path your M3 DAL lives at
import { Card, Empty } from '@/components/dashboard/Card'
import { Badge, severityTone } from '@/components/dashboard/Badge'

export async function MyOpenAlerts() {
  const open = (await listMyAlerts()).filter(a => a.status !== 'Resolved').slice(0, 5)

  return (
    <Card title="Open alerts" href="/patient/alerts">
      {open.length === 0 ? (
        <Empty>No open alerts.</Empty>
      ) : (
        <ul className="space-y-2">
          {open.map(a => (
            <li key={a.id} className="text-sm space-y-0.5">
              <div className="flex items-center gap-2">
                <Badge tone={severityTone[a.severity]}>{a.severity}</Badge>
                <span>{a.message}</span>
              </div>
              <p className="text-gray-600">
                {a.status === 'Acknowledged' && a.handledBy
                  ? `Seen by Dr ${a.handledBy.firstName} ${a.handledBy.lastName}`
                  : 'Waiting for a doctor to see it'}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
