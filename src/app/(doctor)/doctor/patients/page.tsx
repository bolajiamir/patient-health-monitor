import { Suspense } from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import { Card, Empty, PanelSkeleton } from '@/components/dashboard/Card'
import { Badge, healthTone } from '@/components/dashboard/Badge'
import { LocalTime } from '@/components/LocalTime'
import { listMyPatientsWithStatus } from '@/lib/data/dashboard'

export const metadata: Metadata = { title: 'Patients' }

async function PatientsTable() {
    const patients = await listMyPatientsWithStatus()

    if (patients.length === 0) {
        return (
            <Card title="Your patients">
                <Empty>
                    No patients yet. Patients appear here once you confirm an appointment with them.{' '}
                    <Link className="underline" href="/doctor/appointments">Go to appointments</Link>
                </Empty>
            </Card>
        )
    }

    const critical = patients.filter(p => p.latest?.status === 'Critical').length
    const warning = patients.filter(p => p.latest?.status === 'Warning').length

    return (
        <Card title={`Your patients (${patients.length})`}>
            <p className="text-sm text-gray-700">
                {critical} critical · {warning} warning
            </p>

            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <caption className="sr-only">Your patients, most urgent first</caption>
                    <thead>
                        <tr className="text-left text-gray-600">
                            <th className="pr-3 font-medium">Patient</th>
                            <th className="pr-3 font-medium">Latest status</th>
                            <th className="pr-3 font-medium">Last reading</th>
                            <th className="font-medium"><span className="sr-only">Actions</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        {patients.map(p => (
                            <tr key={p.id} className="border-t">
                                <td className="py-2 pr-3 font-medium">{p.firstName} {p.lastName}</td>
                                <td className="pr-3">
                                    {p.latest
                                        ? <Badge tone={healthTone[p.latest.status]}>{p.latest.status}</Badge>
                                        : <Badge>No readings</Badge>}
                                </td>
                                <td className="pr-3">
                                    {p.latest ? <LocalTime iso={p.latest.recordedAt.toISOString()} /> : '—'}
                                </td>
                                <td>
                                    <Link className="underline" href={`/doctor/patients/${p.id}`}>
                                        View records<span className="sr-only"> for {p.firstName} {p.lastName}</span>
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </Card>
    )
}

export default function DoctorPatientsPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-xl font-semibold">Patients</h1>
            <Suspense fallback={<PanelSkeleton title="Your patients" />}>
                <PatientsTable />
            </Suspense>
        </div>
    )
}
