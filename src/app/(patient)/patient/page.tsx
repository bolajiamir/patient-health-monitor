// src/app/(patient)/patient/page.tsx
import { Suspense } from 'react'
import { PanelSkeleton } from '@/components/dashboard/Card'
import { UpcomingAppointments } from './_components/UpcomingAppointments'
import { MyOpenAlerts } from './_components/MyOpenAlerts'

export default function PatientDashboard() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <Suspense fallback={<PanelSkeleton title="Upcoming appointments" />}>
          <UpcomingAppointments />
        </Suspense>
        <Suspense fallback={<PanelSkeleton title="Open alerts" />}>
          <MyOpenAlerts />
        </Suspense>
      </div>
    </div>
  )
}
