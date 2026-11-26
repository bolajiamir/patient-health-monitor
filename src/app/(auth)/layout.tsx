import type { ReactNode } from 'react'
import { Logo } from '@/components/brand/Logo'

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-6 px-4">
            <div className="flex justify-center"><Logo className="h-12" /></div>
            {children}
        </main>
    )
}
