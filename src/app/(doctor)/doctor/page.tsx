// src/app/(doctor)/doctor/page.tsx
import { Suspense } from 'react'
import { PanelSkeleton } from '@/components/dashboard/Card'
import { PendingRequests } from './_components/PendingRequests'
import { UpcomingConfirmed } from './_components/UpcomingConfirmed'
import { OpenAlerts } from './_components/OpenAlerts'

export default function DoctorDashboard() {
  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Dashboard</h1>
      <Suspense fallback={<PanelSkeleton title="Open alerts" />}><OpenAlerts /></Suspense>
      <div className="grid gap-4 md:grid-cols-2">
        <Suspense fallback={<PanelSkeleton title="Appointment requests" />}><PendingRequests /></Suspense>
        <Suspense fallback={<PanelSkeleton title="Upcoming appointments" />}><UpcomingConfirmed /></Suspense>
      </div>
    </div>
  )
}
