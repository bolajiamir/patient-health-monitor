import {describe, it, expect, beforeAll, afterAll, vi} from 'vitest'

const ctx = vi.hoisted(() => ({viewer: null as any}))
vi.mock('server-only', () => ({}))
vi.mock('@/lib/auth/session', () => ({
  requireViewer: async () => ctx.viewer,
  requireRole: async (role: string) => {
    if (ctx.viewer.role !== role) throw new Error('wrong role')
    return ctx.viewer
  },
}))


import { db } from '@/lib/db'
import { bookAppointment, confirmAppointment, cancelAppointment, BookingError } from './appointments'
import { doctorHasLinkToPatient } from '@/lib/auth/guards'
import { ConflictError, ForbiddenError } from '@/lib/auth/guards'
import { isWithinClinicHours } from '@/lib/appointments/hours'
import {makeUser, cleanTestData } from '@/tests/fixtures'

// The n-th future slot that is not a boundary and inside clinic hours
function openSlot(n = 0): Date {
  const STEP = 30 * 60_000
  const d = new Date(Math.ceil((Date.now() + 86_400_000) / STEP) * STEP)
  let found = -1
  for (;;) {
    if (isWithinClinicHours(d) && ++found === n) return d
    d.setTime(d.getTime() + STEP) 
  }
}

describe ('appointments drive authorization', async () => {
  const patient = await makeUser('PATIENT')
  const doctor = await makeUser('DOCTOR')
  const doctor2 = await makeUser('DOCTOR')
  const asPatient = () => { ctx.viewer = {userId: patient.userId, role: patient.role}}
  const asDoctor =  (d = doctor) => {ctx.viewer = {userId: d.userId, role: d.role}}

  const book = (when: Date) => bookAppointment({doctorId: doctor.userId, appointmentDateTime: when, reasonsForVisit: 'checkup'})

  it('book -> no access -> confirm -> access -> cancel -> no access', async () => {
    asPatient()
    const appt = await book(openSlot((0)))
    expect(await doctorHasLinkToPatient(doctor.userId, patient.userId)).toBe(false) 

    asDoctor()
    await confirmAppointment(appt.id)
    expect(await doctorHasLinkToPatient(doctor.userId, patient.userId)).toBe(true)

    await cancelAppointment(appt.id)
    expect(await doctorHasLinkToPatient(doctor.userId, patient.userId)).toBe(false)
  
  })

  it('Completed still grants access', async () => {
    await db.appointment.create({data: {
      patientId: patient.userId, doctorId: doctor2.userId, status: 'Completed',
      appointmentDateTime: new Date('2020-01-06T09:00:00Z'), reasonsForVisit: 'past visit',
    }})
    expect(await doctorHasLinkToPatient(doctor2.userId, patient.userId)).toBe(true)
  })

  it('double-booking a slot fails; a cancelled slot can be rebooked', async () => {
    asPatient()
    const slot = openSlot(1)
    const first = await book(slot)
    await expect(book(slot)).rejects.toMatchObject({code: 'SLOT_TAKEN'})
    asDoctor(); await cancelAppointment(first.id)
    asPatient(); await expect(book(slot)).resolves.toBeTruthy()
  })

  it('rejects past times and off-slot times', async () => {
    asPatient()
    await expect(book(new Date(Date.now() - 3_600_000))).rejects.toBeInstanceOf(BookingError)
    await expect(book(new Date(openSlot(2).getTime() + 60_000))).rejects.toMatchObject({code: 'NOT_A_SLOT'})
  })

  it('a patient cannot confirm; another doctor cannot touch it', async () => {
    asPatient(); const appt = await book(openSlot(3))
    await expect(confirmAppointment(appt.id)).rejects.toBeInstanceOf(ConflictError)
    asDoctor(doctor2)
    await expect(confirmAppointment(appt.id)).rejects.toBeInstanceOf(ForbiddenError)
  })

  it('two simultaenous confirms; exactly one wins', async () => {
    asPatient(); const appt = await book(openSlot(4))
    asDoctor()
    const results = await Promise.allSettled([confirmAppointment(appt.id),
    confirmAppointment(appt.id)])
    expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1)
  }) 
})
