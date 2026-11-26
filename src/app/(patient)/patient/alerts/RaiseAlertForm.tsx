'use client'
import { useActionState } from 'react'
import { raiseAlertAction, type AlertState } from './actions'
import { SubmitButton } from '@/components/forms/SubmitButton'
import { FormMessage, FieldError } from '@/components/forms/messages'

const SEVERITIES = [
    { value: 'Low', label: 'Low: mild, not urgent' },
    { value: 'Medium', label: 'Medium: concerning, should be looked at soon' },
    { value: 'High', label: 'High: serious symptoms' },
    { value: 'Critical', label: 'Critical: severe or getting worse fast' },
]

const INPUT = 'w-full rounded border p-2 text-sm'

export function RaiseAlertForm() {
    const [state, action] = useActionState<AlertState, FormData>(raiseAlertAction, { ok: false })
    const errors = state.fieldErrors ?? {}
    const v = state.values

    return (
        <form action={action} className="space-y-4">
            <div className="space-y-1">
                <label htmlFor="message" className="text-sm font-medium">What is happening?</label>
                <textarea
                    id="message" name="message" rows={4} required minLength={10} maxLength={1000}
                    className={INPUT} defaultValue={v?.message ?? ''}
                    aria-invalid={errors.message ? true : undefined}
                    aria-describedby="message-error"
                />
                <FieldError id="message-error" messages={errors.message} />
            </div>

            <div className="space-y-1">
                <label htmlFor="severity" className="text-sm font-medium">How serious does it feel?</label>
                <select
                    id="severity" name="severity" required className={INPUT}
                    defaultValue={v?.severity || 'Medium'}
                    aria-invalid={errors.severity ? true : undefined}
                    aria-describedby="severity-error"
                >
                    {SEVERITIES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
                <FieldError id="severity-error" messages={errors.severity} />
            </div>

            {state.formError && <FormMessage kind="error">{state.formError}</FormMessage>}
            {state.ok && <FormMessage kind="success">Alert sent. Your doctors will see it.</FormMessage>}

            <SubmitButton pendingLabel="Sending…">Send alert</SubmitButton>
        </form>
    )
}
