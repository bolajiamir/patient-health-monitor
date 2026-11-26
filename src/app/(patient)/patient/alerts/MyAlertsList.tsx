import { listMyAlerts } from '@/lib/data/alerts'
import { Card, Empty } from '@/components/dashboard/Card'
import { Badge, severityTone } from '@/components/dashboard/Badge'
import { LocalTime } from '@/components/LocalTime'

type Row = Awaited<ReturnType<typeof listMyAlerts>>[number]

function AlertRow({ a }: { a: Row }) {
    return (
        <li className="space-y-1 border-t pt-3 text-sm first:border-t-0 first:pt-0">
            <div className="flex flex-wrap items-center gap-2">
                <Badge tone={severityTone[a.severity]}>{a.severity}</Badge>
                <Badge>{a.status}</Badge>
                <span className="text-gray-600">
                    <LocalTime iso={a.createdAt.toISOString()} />
                </span>
            </div>
            <p>{a.message}</p>
            <p className="text-gray-600">
                {a.status === 'Open' && 'Waiting for a doctor to see it.'}
                {a.status === 'Acknowledged' &&
                    (a.handledBy ? `Seen by Dr ${a.handledBy.firstName} ${a.handledBy.lastName}.` : 'Seen by a doctor.')}
                {a.status === 'Resolved' && a.resolvedAt && (
                    <>Resolved <LocalTime iso={a.resolvedAt.toISOString()} />.</>
                )}
            </p>
        </li>
    )
}

export async function MyAlertsList() {
    const all = await listMyAlerts()                     // newest first, from the DAL
    const open = all.filter(a => a.status !== 'Resolved')
    const resolved = all.filter(a => a.status === 'Resolved')

    return (
        <Card title="Your alerts">
            <section aria-labelledby="open-h" className="space-y-3">
                <h3 id="open-h" className="text-sm font-semibold">Open</h3>
                {open.length === 0
                    ? <Empty>No open alerts.</Empty>
                    : <ul className="space-y-3">{open.map(a => <AlertRow key={a.id} a={a} />)}</ul>}
            </section>

            <section aria-labelledby="resolved-h" className="space-y-3">
                <h3 id="resolved-h" className="text-sm font-semibold">Resolved</h3>
                {resolved.length === 0
                    ? <Empty>Nothing resolved yet.</Empty>
                    : <ul className="space-y-3">{resolved.map(a => <AlertRow key={a.id} a={a} />)}</ul>}
            </section>
        </Card>
    )
}
