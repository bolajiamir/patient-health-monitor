import type { AppointmentStatus } from '@/generated/prisma/client'

export const SLOT_MINUTES = 30

export const ACCESS_GRANTING_STATUSES = ['Confirmed', 'Completed'] as const satisfies readonly AppointmentStatus[]

export type Actor = 'doctor' | 'patient'

export const TRANSITIONS: Record<
  AppointmentStatus,
  Partial<Record<AppointmentStatus, readonly Actor[]>>>
  = {
    Pending: { Confirmed: ['doctor'], Cancelled: ['doctor', 'patient']},
    Confirmed: { Completed: ['doctor'], Cancelled: ['doctor', 'patient']},
    Completed: {},
    Cancelled: {},
  }

export function canTransition(from: AppointmentStatus, to: AppointmentStatus, actor: Actor): boolean {
  return TRANSITIONS[from][to]?.includes(actor) ?? false
}

export function isSlotStart(d: Date) {
  return (
    !Number.isNaN(d.getTime()) &&
    d.getUTCSeconds() === 0 &&
    d.getUTCMilliseconds() === 0 &&
    d.getUTCMinutes() % SLOT_MINUTES === 0 
  )
}
