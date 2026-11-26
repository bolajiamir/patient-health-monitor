'use client'
import { useActionState } from 'react'
import { recordVitalsAction, type VitalsState } from './actions'
import { SubmitButton } from '@/components/forms/SubmitButton'
import { FormMessage, FieldError } from '@/components/forms/messages'
import { Badge, healthTone } from '@/components/dashboard/Badge'
import { HealthStatus } from '@/generated/prisma/client'

const FIELDS = [
    { name: 'systolic', label: 'Systolic (top number)', unit: 'mmHg', min: 50, max: 260, step: 1 },
    { name: 'diastolic', label: 'Diastolic (bottom number)', unit: 'mmHg', min: 30, max: 160, step: 1 },
    { name: 'heartRate', label: 'Heart rate', unit: 'bpm', min: 20, max: 250, step: 1 },
    { name: 'temperature', label: 'Temperature', unit: '°C', min: 30, max: 45, step: 0.1 },
] as const

const INPUT = 'w-full rounded border p-2 text-sm'

export function RecordVitalsForm() {
    const [state, action] = useActionState<VitalsState, FormData>(recordVitalsAction, { ok: false })
    const errors = state.fieldErrors ?? {}
    const status: HealthStatus = state.status as HealthStatus
    const v = state.values

    return (
        <form
            className="space-y-4"
            action={formData => {
                // Same trick as the booking form: convert the zone-less local time to a UTC instant.
                const local = String(formData.get('recordedAtLocal') ?? '')
                const d = local ? new Date(local) : null
                formData.set('recordedAt', d && !Number.isNaN(d.getTime()) ? d.toISOString() : '')
                action(formData)
            }}
        >
            {FIELDS.map(f => (
                <div key={f.name} className="space-y-1">
                    <label htmlFor={f.name} className="text-sm font-medium">
                        {f.label} <span className="font-normal text-gray-600">({f.unit})</span>
                    </label>
                    <input
                        id={f.name} name={f.name} type="number" inputMode="decimal" required
                        min={f.min} max={f.max} step={f.step} className={INPUT}
                        defaultValue={v?.[f.name] ?? ''}
                        aria-invalid={errors[f.name] ? true : undefined}
                        aria-describedby={`${f.name}-error`}
                    />
                    <FieldError id={`${f.name}-error`} messages={errors[f.name]} />
                </div>
            ))}

            <div className="space-y-1">
                <label htmlFor="recordedAtLocal" className="text-sm font-medium">
                    When was it taken? <span className="font-normal text-gray-600">(optional, defaults to now)</span>
                </label>
                <input id="recordedAtLocal" name="recordedAtLocal" type="datetime-local"
                    className={INPUT} defaultValue={v?.recordedAt ?? ''}
                    aria-describedby="recordedAt-error" />
                <FieldError id="recordedAt-error" messages={errors.recordedAt} />
            </div>

            {state.formError && <FormMessage kind="error">{state.formError}</FormMessage>}
            {state.ok && state.status && (
                <FormMessage kind="success">
                    Reading saved. Status: <Badge tone={healthTone[status]}>{state.status}</Badge>
                    {state.status !== 'Normal' && ' If you feel unwell, contact your doctor or emergency services.'}
                </FormMessage>
            )}

            <SubmitButton pendingLabel="Saving…">Save reading</SubmitButton>
        </form>
    )
}
