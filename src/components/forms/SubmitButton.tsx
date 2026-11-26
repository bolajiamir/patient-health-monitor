'use client'
import { useFormStatus } from 'react-dom'
import type { ReactNode } from 'react'

const STYLES = {
    primary: 'rounded bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700',
    link: 'text-sm underline',
} as const

export function SubmitButton({
    children,
    pendingLabel = 'Working...',
    variant = 'primary'

}: {
    children: ReactNode,
    pendingLabel?: string,
    variant?: keyof typeof STYLES
}) {
    const { pending } = useFormStatus()
    return (
        <button
            type="submit"
            disabled={pending}
            className={`${STYLES[variant]} disabled:cursor-not-allowed disabled:opacity-60`}
        >
            {pending ? pendingLabel : children}
        </button>
    )
}
