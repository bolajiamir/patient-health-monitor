import type { ReactNode } from 'react'
import { requireRole } from '@/lib/auth/session'
import { AppShell } from '@/components/shell/AppShell'

export default async function AdminLayout({ children }: { children: ReactNode }) {
    const viewer = await requireRole('ADMIN')   // also runs before any page streams
    return <AppShell viewer={viewer}>{children}</AppShell>
}
