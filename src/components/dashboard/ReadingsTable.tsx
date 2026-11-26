import type { HealthStatus } from '@/generated/prisma/client'
import { Badge, healthTone } from './Badge'
import { LocalTime } from '../LocalTime'

type Reading = {
    id: string; systolic: number; diastolic: number; heartRate: number
    temperature: number; status: HealthStatus; recordedAt: string
}

export function ReadingsTable({ rows }: { rows: Reading[] }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <caption className="sr-only">Recorded readings, newest first</caption>
                <thead>
                    <tr className="text-left text-gray-600">
                        <th className="pr-3 font-medium">When</th>
                        <th className="pr-3 font-medium">BP (mmHg)</th>
                        <th className="pr-3 font-medium">HR (bpm)</th>
                        <th className="pr-3 font-medium">Temp (°C)</th>
                        <th className="font-medium">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(r => (
                        <tr key={r.id} className="border-t">
                            <td className="py-1 pr-3"><LocalTime iso={r.recordedAt} /></td>
                            <td className="pr-3">{r.systolic}/{r.diastolic}</td>
                            <td className="pr-3">{r.heartRate}</td>
                            <td className="pr-3">{r.temperature.toFixed(1)}</td>
                            <td><Badge tone={healthTone[r.status]}>{r.status}</Badge></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
