import 'server-only'
import { db } from '@/lib/db'
import { requireRole, type Viewer } from '@/lib/auth/session'
import type { AuditAction } from '@/generated/prisma/client'

export async function recordAccess(actor: Viewer, action: AuditAction, subjectId: string) {
    await db.auditLog.create({
        data: {
            actorId: actor.userId,
            actorRole: actor.role,
            action,
            subjectId,
        }
    })
}

export async function listRecentAccess(opts: { subjectId?: string; take?: number } = {}) {
    await requireRole('ADMIN')

    const rows = await db.auditLog.findMany({
        where: opts.subjectId ? { subjectId: opts.subjectId } : undefined,
        orderBy: { createdAt: 'desc' },
        take: Math.min(opts.take ?? 50, 200),
    })

    const ids = [... new Set(rows.flatMap((r) => [r.actorId, r.subjectId]))]
    const people = await db.user.findMany({
        where: { id: { in: ids } },
        select: {
            id: true, email: true,
            patient: { select: { firstName: true, lastName: true } },
            doctor: { select: { firstName: true, lastName: true } }
        }
    })

    const byId = new Map(people.map(u => [u.id, u]))
    const displayName = (id: string) => {
        const u = byId.get(id)
        if (!u) return '(removed user)'
        const profile = u.patient ?? u.doctor
        return profile ? `${profile.firstName} ${profile.lastName}` : u.email
    }

    return rows.map(r => ({
        id: r.id,
        createdAt: r.createdAt,
        action: r.action,
        actorRole: r.actorRole,
        actor: byId.get(r.actorId)?.email ?? '(removed user)',
        subject: displayName(r.subjectId),

    }))
}
