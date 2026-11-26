import { listAlertsForDoctor } from '@/lib/data/alerts'
import { acknowledgeAlertAction, resolveAlertAction } from './actions'

const SEVERITY_STYLE: Record<string, string> = {
    Critical: 'bg-red-100 text-red-800',
    High: 'bg-orange-100 text-orange-800',
    Medium: 'bg-amber-100 text-amber-800',
    Low: 'bg-gray-100 text-grey-700'
}

export default async function AlertsPage() {
    const alerts = await listAlertsForDoctor()

    if (alerts.length === 0) {
        return <p className="p-6 text-gray-500">No alerts from your patients.</p>
    }
    return (
        <ul className="mx-auto max-w-2xl divide-y p-6">
            {alerts.map((a) => (
                <li key={a.id} className="flex flex-col gap-2 py-4">
                    <div className="flex items-center gap-2">
                        <span className={`rounded px-2 py-0.5 text-xs font-semibold ${SEVERITY_STYLE[a.severity]}`}>
                            {a.severity}
                        </span>
                        <span className="text-xs text-gray-500">{a.status}</span>
                        <span className="ml-auto text-xs text-gray-500">
                            {a.patient.id} {a.patient.lastName} ·{' '}
                            {new Date(a.createdAt).toLocaleString()}
                        </span>
                    </div>

                    <p>{a.message}</p>

                    {a.handledBy && (
                        <p className="text-xs text-gray-500">
                            Handled by Dr {a.handledBy.lastName}
                        </p>
                    )}

                    <div className="flex gap-2">
                        {a.status === 'Open' && (
                            <form action={acknowledgeAlertAction}>
                                <input type="hidden" name="alertId" value={a.id} />
                                <button className="rounded border px-3 py-1 text-sm">Acknowledge</button>
                            </form>
                        )}
                        {a.status !== 'Resolved' && (
                            <form action={resolveAlertAction}>
                                <input type="hidden" name="alertId" value={a.id} />
                                <button className="rounded bg-black px-3 py-1 text-sm text-white">Resolve</button>
                            </form>
                        )}
                    </div>
                </li>
            ))}
        </ul>
    )
}
