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
import { listHealthRecords } from '@/lib/data/health-records'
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

import { createDoctor, setDoctorActive, resetDoctorPassword, EmailTakenError } from './admin-users'
import { listActiveDoctors } from './appointments'

describe('admin user management', () => {
    it('only an admin can create doctors', async () => {
        as(chen)
        await expect(createDoctor({ email: 'x@example.test', firstName: 'A', lastName: 'B', specialty: 'S' })).rejects.toThrow()
    })

    it('creates a user plus doctor, stores a hash (not the password), and audits it', async () => {
        as(root)
        const { userId, tempPassword } = await createDoctor({ email: `new-${Date.now()}@example.test`, firstName: 'New', lastName: 'Doc', specialty: 'ENT' })
        const user = await db.user.findUniqueOrThrow({ where: { id: userId }, include: { doctor: true } })
        expect(user.doctor).not.toBeNull()
        expect(user.passwordHash).not.toBe(tempPassword)
        expect(await db.auditLog.count({ where: { actorId: root.userId, action: 'DoctorCreated', subjectId: userId } })).toBe(1)
    })

    it('rejects a duplicate email', async () => {
        as(root)
        const email = `dup-${Date.now()}@example.test`
        await createDoctor({ email, firstName: 'A', lastName: 'B', specialty: 'S' })
        await expect(createDoctor({ email, firstName: 'A', lastName: 'B', specialty: 'S' })).rejects.toBeInstanceOf(EmailTakenError)
    })

    it('a deactivated doctor drops out of the booking directory', async () => {
        as(root); await setDoctorActive(chen.userId, false)
        as(alice)
        expect((await listActiveDoctors()).some(d => d.id === chen.userId)).toBe(false)
        as(root); await setDoctorActive(chen.userId, true)
    })

    it('cannot deactivate or reset an admin', async () => {
        as(root)
        await expect(setDoctorActive(root.userId, false)).rejects.toBeInstanceOf(ForbiddenError)
        await expect(resetDoctorPassword(root.userId)).rejects.toBeInstanceOf(ForbiddenError)
    })
})
