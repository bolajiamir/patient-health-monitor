'use client'
import { useFormStatus } from 'react-dom'
import type { ReactNode } from 'react'

export function ConfirmButton({
    message,
    children,
    pendingLabel = 'Working…',
}: {
    message: string
    children: ReactNode
    pendingLabel?: string
}) {
    const { pending } = useFormStatus()
    return (
        <button
            type="submit"
            disabled={pending}
            className="text-sm underline disabled:opacity-60"
            onClick={e => { if (!window.confirm(message)) e.preventDefault() }}
        >
            {pending ? pendingLabel : children}
        </button>
    )
}
