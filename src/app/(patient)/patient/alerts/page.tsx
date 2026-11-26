import { Suspense } from 'react'
import type { Metadata } from 'next'
import { Card, PanelSkeleton } from '@/components/dashboard/Card'
import { RaiseAlertForm } from './RaiseAlertForm'
import { MyAlertsList } from './MyAlertsList'

export const metadata: Metadata = { title: 'Alerts' }

export default function PatientAlertsPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-xl font-semibold">Alerts</h1>

            {/* This app is not an emergency service; say so where someone might need it. */}
            <p role="note" className="rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
                If this is an emergency, contact your local emergency services now. Alerts are seen by
                your doctors, but not instantly.
            </p>

            <div className="grid gap-4 md:grid-cols-[2fr_3fr]">
                <Card title="Raise an alert">
                    <RaiseAlertForm />
                    <p className="text-xs text-gray-600">
                        Doctors you have a confirmed appointment with can see your alerts.
                    </p>
                </Card>

                <Suspense fallback={<PanelSkeleton title="Your alerts" />}>
                    <MyAlertsList />
                </Suspense>
            </div>
        </div>
    )
}
