'use client'

import { useActionState } from 'react'
import { recordVitalsAction, type VitalsState } from '../actions'

const initial: VitalsState = { ok: false }


export function VitalsForm() {
    const [state, formAction, pending] = useActionState(recordVitalsAction, initial)

    const field = (name: string, label: string, unit: string, step = '1') => (
        <label className="flex flex-col gap-1">
            <span className="text-sm font-medium">{label} <span className="text-gray-500">({unit})</span></span>
            <input
                name={name}
                type="number"
                step={step}
                inputMode="decimal"
                required
                className="rounded border p-2"
            />
            {state.fieldErrors?.[name] && (
                <span className="text-xs text-red-600">{state.fieldErrors[name]!.join(', ')}</span>
            )}
        </label>
    )

    return (
        <form action={formAction} className="flex max-w-sm flex-col gap-4">
            {field('systolic', 'Systolic', 'mmHg')}
            {field('diastolic', 'Diastolic', 'mmHg')}
            {field('heartRate', 'Heart rate', 'bpm')}
            {field('temperature', 'Temperature', '°C', '0.1')}

            {state.formError && <p className="text-sm text-red-600">{state.formError}</p>}
            {state.ok && (
                <p className="text-sm text-green-700">
                    Saved — classified as <strong>{state.status}</strong>.
                </p>
            )}

            <button disabled={pending} className="rounded bg-black p-2 text-white disabled:opacity-50">
                {pending ? 'Saving…' : 'Save reading'}
            </button>
        </form>
    )
}


