'use client'
import { useActionState } from 'react'
import { bookAppointmentAction, type BookState } from './actions'
import { SubmitButton } from '@/components/forms/SubmitButton'
import { FormMessage, FieldError } from '@/components/forms/messages'

type Doctor = { id: string; firstName: string; lastName: string }

const INPUT = 'w-full rounded border p-2 text-sm'

export function BookingForm({ doctors }: { doctors: Doctor[] }) {
    const [state, action] = useActionState<BookState, FormData>(bookAppointmentAction, { ok: false })
    const errors = state.fieldErrors ?? {}
    const v = state.values

    return (
        <form
            className="space-y-4"
            action={formData => {
                // datetime-local gives a zone-less local string; convert it to a UTC instant
                // just before sending. The server ignores `appointmentLocal`.
                const d = new Date(String(formData.get('appointmentLocal') ?? ''))
                formData.set('appointmentDateTime', Number.isNaN(d.getTime()) ? '' : d.toISOString())
                action(formData)
            }}
        >
            <div className="space-y-1">
                <label htmlFor="doctorId" className="text-sm font-medium">Doctor</label>
                <select
                    id="doctorId" name="doctorId" required className={INPUT}
                    defaultValue={v?.doctorId ?? ''}
                    aria-invalid={errors.doctorId ? true : undefined}
                    aria-describedby="doctorId-error"
                >
                    <option value="">Choose a doctor…</option>
                    {doctors.map(d => (
                        <option key={d.id} value={d.id}>Dr {d.firstName} {d.lastName}</option>
                    ))}
                </select>
                <FieldError id="doctorId-error" messages={errors.doctorId} />
            </div>

            <div className="space-y-1">
                <label htmlFor="appointmentLocal" className="text-sm font-medium">Date and time</label>
                <input
                    id="appointmentLocal" name="appointmentLocal" type="datetime-local" step={1800}
                    required className={INPUT} defaultValue={v?.appointmentLocal ?? ''}
                    aria-invalid={errors.appointmentDateTime ? true : undefined}
                    aria-describedby="appointmentLocal-help appointmentDateTime-error"
                />
                <p id="appointmentLocal-help" className="text-xs text-gray-600">
                    Appointments start on the hour or half hour.
                </p>
                <FieldError id="appointmentDateTime-error" messages={errors.appointmentDateTime} />
            </div>

            <div className="space-y-1">
                <label htmlFor="reasonsForVisit" className="text-sm font-medium">Reason for visit</label>
                <textarea
                    id="reasonsForVisit" name="reasonsForVisit" rows={3} required minLength={3} maxLength={500}
                    className={INPUT} defaultValue={v?.reasonsForVisit ?? ''}
                    aria-invalid={errors.reasonsForVisit ? true : undefined}
                    aria-describedby="reasonsForVisit-error"
                />
                <FieldError id="reasonsForVisit-error" messages={errors.reasonsForVisit} />
            </div>

            {state.formError && <FormMessage kind="error">{state.formError}</FormMessage>}
            {state.ok && <FormMessage kind="success">Requested. The doctor will confirm.</FormMessage>}

            <SubmitButton pendingLabel="Requesting…">Request appointment</SubmitButton>
        </form>
    )
}
