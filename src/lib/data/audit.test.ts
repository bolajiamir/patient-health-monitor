import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'

const ctx = vi.hoisted(() => ({ viewer: null as any }))
vi.mock('server-only', () => ({}))
vi.mock('@/lib/auth/session', () => ({
    requireViewer: async () => ctx.viewer,
    requireRole: async (role: string) => {
        if (ctx.viewer.role !== role) throw new Error('wrong role')
        return ctx.viewer
    },
}))

import { db } from '@/lib/db'
import { ForbiddenError } from '@/lib/auth/guards'
import { recordAccess } from './audit'
import { listHealthRecords } from '@/lib/data/health-records'   // your M2 read function
import { makeUser, makeAppointment, cleanTestData } from '@/tests/fixtures'
import type { Viewer } from '@/lib/auth/session'

let alice: Viewer, chen: Viewer, patel: Viewer, root: Viewer
const as = (v: Viewer) => { ctx.viewer = v }
const viewRows = (actor: Viewer, patient: Viewer) =>
    db.auditLog.findMany({ where: { actorId: actor.userId, subjectId: patient.userId, action: 'RecordsViewed' } })

beforeAll(async () => {
    alice = await makeUser('PATIENT'); chen = await makeUser('DOCTOR')
    patel = await makeUser('DOCTOR'); root = await makeUser('ADMIN')
    await makeAppointment(alice, chen, 'Confirmed')   // chen is linked; patel is not
})
// Audit rows can't be deleted (that is the point), so tests assert on their own unique ids.
afterAll(cleanTestData)



describe('audit log', () => {
    it('admin reads a patient: exactly one row with the admin id', async () => {
        as(root); await listHealthRecords(alice.userId)
        const rows = await viewRows(root, alice)
        expect(rows).toHaveLength(1)
        expect(rows[0]).toMatchObject({ actorRole: 'ADMIN' })
    })

    it('linked doctor reads: one DOCTOR row', async () => {
        as(chen); await listHealthRecords(alice.userId)
        expect(await viewRows(chen, alice)).toHaveLength(1)
    })

    it('denied doctor: error, and zero rows (the negative case people forget)', async () => {
        as(patel)
        await expect(listHealthRecords(alice.userId)).rejects.toBeInstanceOf(ForbiddenError)
        expect(await viewRows(patel, alice)).toHaveLength(0)
    })

    it('patient reading their own records writes no row', async () => {
        as(alice); await listHealthRecords(alice.userId)
        expect(await viewRows(alice, alice)).toHaveLength(0)
    })

    it('is append-only at the database level', async () => {
        as(root)
        await recordAccess(root, 'DoctorCreated', chen.userId)
        const row = await db.auditLog.findFirstOrThrow({ where: { actorId: root.userId, action: 'DoctorCreated' } })
        await expect(db.auditLog.update({ where: { id: row.id }, data: { action: 'RecordsViewed' } })).rejects.toThrow(/append-only/)
        await expect(db.auditLog.delete({ where: { id: row.id } })).rejects.toThrow(/append-only/)
    })

    it('stores ids and the action only', async () => {
        const row = await db.auditLog.findFirstOrThrow({ where: { actorId: root.userId } })
        expect(Object.keys(row).sort()).toEqual(
            ['action', 'actorId', 'actorRole', 'createdAt', 'id', 'subjectId'],
        )
    })
})
