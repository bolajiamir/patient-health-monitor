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
import * as alertsModule from './alerts'
import { raiseOrCoalasceCriticalAlert } from '@/lib/data/alerts'
import { createHealthRecordForSelf } from './vitals'
import { makeUser, cleanTestData } from '@/tests/fixtures'
import type { Viewer } from '@/lib/auth/session'

const CRITICAL = { systolic: 192, diastolic: 126, heartRate: 118, temperature: 37.2 }
const NORMAL = { systolic: 118, diastolic: 76, heartRate: 72, temperature: 36.8 }

type AlertRow = { id: string; source: string; severity: string; status: string; health_record_id: string | null; count: number }
const alertsFor = (id: string) => db.$queryRaw<AlertRow[]>`
  select id, source::text, severity::text, status::text, health_record_id, occurence_count as count
  from alerts where patient_id = ${id}::uuid order by created_at`

let alice: Viewer
beforeAll(async () => { alice = await makeUser('PATIENT') })
afterAll(cleanTestData)

// Each test uses its own patient so earlier alerts can't affect the next.
async function freshPatient() { const p = await makeUser('PATIENT'); ctx.viewer = p; return p }

describe('automatic critical alert', () => {
    it('a Critical reading creates one AutoCritical alert linked to the record', async () => {
        const p = await freshPatient()
        const record = await createHealthRecordForSelf(CRITICAL)

        const rows = await alertsFor(p.userId)
        expect(rows).toHaveLength(1)
        expect(rows[0]).toMatchObject({
            source: 'AutoCritical', severity: 'Critical', status: 'Open',
            health_record_id: record.id, count: 1,
        })
    })

    it('a Normal reading creates no alert', async () => {
        const p = await freshPatient()
        const record = await createHealthRecordForSelf(NORMAL)
        expect(record.status).toBe('Normal')            // sanity: the fixture really is normal
        expect(await alertsFor(p.userId)).toHaveLength(0)
    })

    it('a repeat Critical reading is counted on the same open alert', async () => {
        const p = await freshPatient()
        const first = await createHealthRecordForSelf(CRITICAL)
        await createHealthRecordForSelf(CRITICAL)

        const rows = await alertsFor(p.userId)
        expect(rows).toHaveLength(1)
        expect(rows[0]).toMatchObject({ count: 2, health_record_id: first.id })   // still the first record
    })

    it('after the alert is resolved, the next Critical reading starts a new one', async () => {
        const p = await freshPatient()
        await createHealthRecordForSelf(CRITICAL)
        await db.alert.updateMany({ where: { patientId: p.userId }, data: { status: 'Resolved', resolvedAt: new Date() } })
        await createHealthRecordForSelf(CRITICAL)
        expect(await alertsFor(p.userId)).toHaveLength(2)
    })

    it('two simultaneous Critical submissions still give one alert with count 2', async () => {
        const p = await freshPatient()
        await Promise.all([createHealthRecordForSelf(CRITICAL), createHealthRecordForSelf(CRITICAL)])
        const rows = await alertsFor(p.userId)
        expect(rows).toHaveLength(1)
        expect(rows[0].count).toBe(2)
    })

    it('if the alert cannot be written, the reading is not saved either', async () => {
        const p = await freshPatient()
        const spy = vi.spyOn(alertsModule, 'raiseOrCoalasceCriticalAlert').mockRejectedValueOnce(new Error('boom'))
        await expect(createHealthRecordForSelf(CRITICAL)).rejects.toThrow('boom')
        spy.mockRestore()
        expect(await db.healthRecord.count({ where: { patientId: p.userId } })).toBe(0)
    })
})
