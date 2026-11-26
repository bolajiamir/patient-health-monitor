import type { ReactNode } from 'react'

export function FormMessage({ kind, children }: { kind: 'error' | 'success'; children: ReactNode }) {
    return (
        <p
            role={kind === 'error' ? 'alert' : 'status'}
            className={`text-sm ${kind === 'error' ? 'text-red-700' : 'text-green-700'}`}
        >
            {children}
        </p>
    )
}

export function FieldError({ id, messages }: { id: string; messages?: string[] }) {
    if (!messages?.length) return null
    return <p id={id} className="text-sm text-red-700">{messages.join(' ')}</p>
}
