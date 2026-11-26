import { Suspense } from 'react'
import type { Metadata } from 'next'
import { Card, Empty, PanelSkeleton } from '@/components/dashboard/Card'
import { ReadingsTable } from '@/components/dashboard/ReadingsTable'
import { listMyRecentReadings } from '@/lib/data/vitals'
import { RecordVitalsForm } from './RecordVitalsForm'

export const metadata: Metadata = { title: 'Vitals' }

async function History() {
    const rows = await listMyRecentReadings(30)
    return (
        <Card title="History (latest 30)">
            {rows.length === 0
                ? <Empty>No readings yet. Record your first one with the form.</Empty>
                : <ReadingsTable rows={rows} />}
        </Card>
    )
}

export default function PatientVitalsPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-xl font-semibold">Vitals</h1>
            <div className="grid gap-4 md:grid-cols-[2fr_3fr]">
                <Card title="Record a reading"><RecordVitalsForm /></Card>
                <Suspense fallback={<PanelSkeleton title="History" />}><History /></Suspense>
            </div>
        </div>
    )
}
