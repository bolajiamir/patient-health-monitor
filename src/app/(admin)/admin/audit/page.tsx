import { listRecentAccess } from '@/lib/data/audit'
import { LocalTime } from '@/components/LocalTime'

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ subject?: string }> }) {
    const { subject } = await searchParams
    const rows = await listRecentAccess({ subjectId: subject })
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead><tr><th>When</th><th>Who</th><th>Action</th><th>About</th></tr></thead>
                <tbody>
                    {rows.map(r => (
                        <tr key={r.id}>
                            <td><LocalTime iso={r.createdAt.toISOString()} /></td>
                            <td>{r.actor} ({r.actorRole})</td>
                            <td>{r.action}</td>
                            <td>{r.subject}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
