import 'server-only'
import { cache } from 'react'
import { notFound, redirect } from 'next/navigation'
import { auth } from '@/auth'
import type { Role } from '@/generated/prisma/client'
import { db } from '../db'

export type Viewer = { userId: string; role: Role; email: string }

// Answers "who is this, if anyone?". NEVER redirects: callers decide what to do.
export const getViewer = cache(async (): Promise<Viewer | null> => {
    const session = await auth()
    const userId = session?.user?.userId
    if (!userId) return null

    const account = await db.user.findUnique({
        where: { id: userId },
        select: { email: true, role: true, isActive: true },
    })
    if (!account?.isActive) return null   // unknown or deactivated user == not signed in

    return { userId, role: account.role, email: account.email }
})

export async function requireViewer(): Promise<Viewer> {
    const viewer = await getViewer()
    if (!viewer) redirect('/login')
    return viewer
}

export async function requireRole(...roles: Role[]): Promise<Viewer> {
    const viewer = await requireViewer()
    console.log('requireRole', { wanted: roles, actual: viewer.role, who: viewer.email })
    if (!roles.includes(viewer.role)) notFound()
    return viewer
}
