// src/components/shell/AppShell.tsx
import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Viewer } from '@/lib/auth/session'
import { NAV, ROOT } from './nav'
import { NavLinks } from './NavLinks'
import { logoutAction } from './actions'
import { Logo } from '@/components/brand/Logo'

const ROLE_LABEL = { PATIENT: 'Patient', DOCTOR: 'Doctor', ADMIN: 'Admin' } as const

export function AppShell({ viewer, children }: { viewer: Viewer; children: ReactNode }) {
    const root = ROOT[viewer.role]

    return (
        <div className="min-h-screen">
            {/* First thing a keyboard user tabs to: jumps past the navigation. */}
            <a
                href="#main"
                className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-10 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:shadow"
            >
                Skip to content
            </a>

            <header className="border-b">
                <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
                    <Logo href={root} />

                    {/* On small screens the links drop to their own full-width row. */}
                    <div className="order-last w-full md:order-none md:w-auto md:flex-1">
                        <NavLinks items={NAV[viewer.role]} rootHref={root} />
                    </div>

                    <div className="ml-auto flex items-center gap-3 text-sm">
                        <span className="hidden text-gray-600 sm:inline">{viewer.email}</span>
                        <span className="rounded border px-2 py-0.5 text-xs">{ROLE_LABEL[viewer.role]}</span>
                        <form action={logoutAction}>
                            <button className="underline">Sign out</button>
                        </form>
                    </div>
                </div>
            </header>

            <main id="main" className="mx-auto max-w-5xl px-4 py-6">{children}</main>
        </div>
    )
}
