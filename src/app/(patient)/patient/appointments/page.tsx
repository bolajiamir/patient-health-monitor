import { Suspense } from 'react'
import type { Metadata } from 'next'
import { Card, Empty, PanelSkeleton } from '@/components/dashboard/Card'
import { listActiveDoctors } from '@/lib/data/appointments'
import { BookingForm } from './BookingForm'
import { AppointmentsList } from './AppointmentsList'

export const metadata: Metadata = { title: 'Appointments' }

async function BookingPanel() {
    const doctors = await listActiveDoctors()
    return (
        <Card title="Request an appointment">
            {doctors.length === 0 ? (
                <Empty> No doctors are available to book right now . </Empty>)
                : (<BookingForm doctors={doctors} />
                )}
            {
                <p className="text-xs text-gray-600">
                    A doctor can see your health records once they confirm an appointment with you.
                    Cancelling an appointment ends the access it gave.
                </p>
            }
        </Card>
    )
}

export default function PatientAppointmentsPage() {
    return (
        <div className="space-y-6">
            <h1 className="text-xl font-semibold">Appointments</h1>
            <div className="grid gap-4 md:grid-cols-[2fr_3fr]">
                <Suspense fallback={<PanelSkeleton title="Request an appointment" />}>
                    <BookingPanel />
                </Suspense>
                <Suspense fallback={<PanelSkeleton title="Your appointments" />}>
                    <AppointmentsList />
                </Suspense>
            </div>
        </div>
    )
}
