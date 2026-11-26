import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'

const ctx = vi.hoisted(() => ({ viewer: null as any }))
vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('@/lib/auth/session', () => ({
    requireViewer: async () => ctx.viewer,
    requireRole: async (role: string) => {
        if (ctx.viewer.role !== role) throw new Error('wrong role')
        return ctx.viewer
    },
}))

import { db } from '@/lib/db'
import { recordVitalsAction } from './actions'
import { makeUser, cleanTestData } from '@/tests/fixtures'   // adjust the depth to your tree
import type { Viewer } from '@/lib/auth/session'

let alice: Viewer, bob: Viewer
beforeAll(async () => { alice = await makeUser('PATIENT'); bob = await makeUser('PATIENT') })
afterAll(cleanTestData)

function form(fields: Record<string, string>) {
    const fd = new FormData()
    for (const [k, v] of Object.entries(fields)) fd.set(k, v)
    return fd
}
const critical = { systolic: '192', diastolic: '126', heartRate: '118', temperature: '37.2' }
const rowsFor = (...ids: string[]) => db.healthRecord.findMany({ where: { patientId: { in: ids } } })

describe('recordVitalsAction', () => {
    it('ignores a forged patientId and a forged status', async () => {
        ctx.viewer = alice
        const res = await recordVitalsAction({ ok: false }, form({ ...critical, patientId: bob.userId, status: 'Normal' }))

        expect(res.ok).toBe(true)
        const rows = await rowsFor(alice.userId, bob.userId)
        expect(rows).toHaveLength(1)
        expect(rows[0]).toMatchObject({ patientId: alice.userId, status: 'Critical' })
    })

    it('rejects absurd values and writes nothing', async () => {
        ctx.viewer = bob
        const res = await recordVitalsAction({ ok: false }, form({ ...critical, systolic: '300' }))
        expect(res.ok).toBe(false)
        expect(res.fieldErrors?.systolic).toBeDefined()
        expect(await rowsFor(bob.userId)).toHaveLength(0)
    })

    it('rejects systolic not above diastolic', async () => {
        ctx.viewer = bob
        const res = await recordVitalsAction({ ok: false }, form({ ...critical, systolic: '80', diastolic: '90' }))
        expect(res.ok).toBe(false)
        expect(await rowsFor(bob.userId)).toHaveLength(0)
    })

    it('rejects a reading dated in the future', async () => {
        ctx.viewer = bob
        const future = new Date(Date.now() + 3_600_000).toISOString()
        const res = await recordVitalsAction({ ok: false }, form({ ...critical, recordedAt: future }))
        expect(res.ok).toBe(false)
        expect(res.fieldErrors?.recordedAt).toBeDefined()
    })

    it('a doctor cannot record vitals', async () => {
        ctx.viewer = { userId: 'x', role: 'DOCTOR', email: 'd@example.test' }
        const res = await recordVitalsAction({ ok: false }, form(critical))
        expect(res.ok).toBe(false)
    })
})
