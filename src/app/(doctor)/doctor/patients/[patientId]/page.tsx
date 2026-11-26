import { Suspense } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { z } from 'zod'
import { Card, Empty, PanelSkeleton } from '@/components/dashboard/Card'
import { ReadingsTable } from '@/components/dashboard/ReadingsTable'
import { orNotFound } from '@/lib/http'
import { getPatientSummary, listHealthRecords } from '@/lib/data/health-records'

const idSchema = z.uuid()

async function Readings({ patientId }: { patientId: string }) {
    const records = await orNotFound(listHealthRecords(patientId))
    return (
        <Card title="Readings">
            {records.length === 0
                ? <Empty>No readings recorded yet.</Empty>
                : <ReadingsTable rows={records} />}
        </Card>
    )
}

export default async function DoctorPatientView({ params }: { params: Promise<{ patientId: string }> }) {
    const { patientId } = await params

    // Malformed, unknown and not-yours all end up on the same not-found page.
    if (!idSchema.safeParse(patientId).success) notFound()
    const patient = await orNotFound(getPatientSummary(patientId))
    if (!patient) notFound()

    return (
        <div className="space-y-6">
            <div>
                <Link href="/doctor/patients" className="text-sm underline">← Patients</Link>
                <h1 className="mt-1 text-xl font-semibold">{patient.firstName} {patient.lastName}</h1>
            </div>
            <Suspense fallback={<PanelSkeleton title="Readings" />}>
                <Readings patientId={patientId} />
            </Suspense>
        </div>
    )
}
