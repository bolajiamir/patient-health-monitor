import { Suspense } from 'react'
import type { Metadata } from 'next'
import { PanelSkeleton } from '@/components/dashboard/Card'
import { AppointmentSections } from './AppointmentSections'

export const metadata: Metadata = { title: 'Appointments' }

export default function DoctorAppointmentsPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-xl font-semibold">Appointments</h1>
            <Suspense fallback={<PanelSkeleton title="Appointments" />}>
                <AppointmentSections />
            </Suspense>
        </div>
    )
}
