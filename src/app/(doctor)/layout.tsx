// src/app/(patient)/layout.tsx
import type { ReactNode } from 'react'
import { requireRole } from '@/lib/auth/session'
import { AppShell } from '@/components/shell/AppShell'

export default async function DoctorLayout({ children }: { children: ReactNode }) {
    const viewer = await requireRole('DOCTOR')   // also runs before any page streams
    return <AppShell viewer={viewer}>{children}</AppShell>
}
