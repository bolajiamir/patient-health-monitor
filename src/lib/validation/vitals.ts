// src/lib/validation/vitals.ts
import { z } from 'zod'

const CLOCK_SKEW_MS = 5 * 60_000   // tolerate a slightly fast phone clock

export const vitalsSchema = z
    .object({
        systolic: z.coerce.number().int('Enter a whole number.')
            .min(50, 'That looks too low. Check the number.').max(260, 'That looks too high. Check the number.'),
        diastolic: z.coerce.number().int('Enter a whole number.')
            .min(30, 'That looks too low. Check the number.').max(160, 'That looks too high. Check the number.'),
        heartRate: z.coerce.number().int('Enter a whole number.')
            .min(20, 'That looks too low. Check the number.').max(250, 'That looks too high. Check the number.'),
        temperature: z.coerce.number()
            .min(30, 'That looks too low. Check the number.').max(45, 'That looks too high. Check the number.'),
        // Optional: when the reading was taken. Empty means "now".
        recordedAt: z.preprocess(
            v => (v === '' || v == null ? undefined : v),
            z.coerce.date()
                .refine(d => d.getTime() <= Date.now() + CLOCK_SKEW_MS, 'The time cannot be in the future.')
                .optional(),
        ),
        // ❌ no patientId: from the session
        // ❌ no status:    computed by deriveHealthStatus()
    })
    .refine(v => v.systolic > v.diastolic, {
        message: 'Systolic (top number) must be higher than diastolic (bottom number).',
        path: ['systolic'],
    })

export type VitalsInput = z.infer<typeof vitalsSchema>
