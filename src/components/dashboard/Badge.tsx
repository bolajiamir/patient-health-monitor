// src/components/dashboard/Badge.tsx
import type { ReactNode } from 'react'
import type { AlertSeverity, AppointmentStatus, HealthStatus } from '@/generated/prisma/client'

export type Tone = 'neutral' | 'good' | 'warn' | 'bad' | 'critical'

const TONE_CLASS: Record<Tone, string> = {
  neutral:  'bg-gray-100 text-gray-900',
  good:     'bg-green-100 text-green-900',
  warn:     'bg-yellow-100 text-yellow-900',
  bad:      'bg-red-100 text-red-900',
  critical: 'bg-red-700 text-white',
}

// The label is always TEXT. Colour alone is never the only signal (accessibility, and
// anyone scanning a table), as your roadmap's M2 traps say.
export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return <span className={`rounded px-2 py-0.5 text-xs font-medium ${TONE_CLASS[tone]}`}>{children}</span>
}

export const appointmentTone: Record<AppointmentStatus, Tone> = {
  Pending: 'warn', Confirmed: 'good', Completed: 'neutral', Cancelled: 'neutral',
}
export const severityTone: Record<AlertSeverity, Tone> = {
  Low: 'neutral', Medium: 'warn', High: 'bad', Critical: 'critical',
}
export const healthTone: Record<HealthStatus, Tone> = {   // used by the vitals panels next
  Normal: 'good', Warning: 'warn', Critical: 'critical',
}
