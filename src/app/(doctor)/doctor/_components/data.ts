// src/app/(doctor)/doctor/_components/data.ts
import { cache } from 'react'
import { listAppointmentsForDoctor } from '@/lib/data/appointments'
import { listAlertsForDoctor } from '@/lib/data/alerts'

export const getAppointments = cache(listAppointmentsForDoctor)
export const getAlerts = cache(listAlertsForDoctor)
