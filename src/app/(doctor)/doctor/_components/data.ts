// src/app/(doctor)/doctor/_components/data.ts
import { cache } from 'react'
import {listMyAppointments } from '@/lib/data/appointments'
import { listAlertsForDoctor } from '@/lib/data/alerts'

export const getAppointments = cache(listMyAppointments)
export const getAlerts = cache(listAlertsForDoctor)
