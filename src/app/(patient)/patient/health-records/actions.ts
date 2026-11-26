'use server'

import { revalidatePath } from 'next/cache'
import { vitalsSchema } from '@/lib/validation/vitals'
import { toFieldErrors, echoFields } from '@/lib/forms'
import { createHealthRecordForSelf } from '@/lib/data/vitals'
import { ForbiddenError } from '@/lib/auth/guards'
import type { HealthStatus } from '@/generated/prisma/client'

import { z } from 'zod'

export type FieldErrors = Record<string, string[]>
type Vitals = 'systolic' | 'diastolic' | 'temperature' | 'heartRate' | 'recordedAt'
const formFields = ['systolic', 'diastolic', 'heartRate', 'temperature', 'recordedAtLocal']

export type VitalsState = {
    status?: HealthStatus
    ok: boolean
    formError?: string
    fieldErrors?: Record<string, string[]>
    values?: Record<Vitals, string>
}

export async function recordVitalsAction(
    _prev: VitalsState,
    formData: FormData,
): Promise<VitalsState> {
    const parsed = vitalsSchema.safeParse(Object.fromEntries(formData))
    if (!parsed.success) {
        return { ok: false, fieldErrors: toFieldErrors(parsed.error), values: echoFields(formData, formFields) }
    }

    try {
        const record = await createHealthRecordForSelf(parsed.data)
        revalidatePath('/patient/vitals')
        revalidatePath('/patient')
        return { ok: true, status: record.status }
    } catch (e) {
        if (e instanceof ForbiddenError) return { ok: false, formError: 'Not allowed.', values: echoFields(formData, formFields) }
        console.error('recordVitalsAction failed', e)
        return { ok: false, formError: 'Something went wrong. Please try again.' }
    }
}


