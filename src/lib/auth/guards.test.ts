import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { assertCanViewPatientRecords, doctorHasLinkToPatient, ForbiddenError } from './guards'
import { db } from '@/lib/db'
import type { Viewer } from './session'
import type { Role } from '@/generated/prisma/client'
import { makeUser, cleanTestData,makeAppointment} from '@/tests/fixtures'

let p1: Viewer , p2: Viewer, d1: Viewer, d2: Viewer,  a:  Viewer

beforeAll(async () => {
   p1 = await makeUser('PATIENT')
   p2 = await makeUser('PATIENT')

   d1 = await makeUser('DOCTOR')
   d2 = await makeUser('DOCTOR')

   a = await makeUser('ADMIN')

   await makeAppointment(p1, d1, 'Confirmed')
   await makeAppointment(p1, d2, 'Completed')
   await makeAppointment(p2, d1, 'Cancelled')
})

describe('assertCanViewPatientRecords', () => {
  it('lets a patient read their own records', async () => {
    await expect(assertCanViewPatientRecords(p1, p1.userId)).resolves.toBeUndefined()
  })

  it('FORBIDS a patient reading another patient', async () => {
    await expect(assertCanViewPatientRecords(p1, p2.userId))
      .rejects.toBeInstanceOf(ForbiddenError)
  })

  it('lets a doctor with a Confirmed appointment read the patient', async () => {
    await expect(assertCanViewPatientRecords(d1, p1.userId)).resolves.toBeUndefined()
  })

  it('lets a doctor with a Completed appointment read the patient', async () => {
    console.log({ p1, d2 })
    console.log(await db.patient.findUnique({ where: { id: p1.userId } }))
    await expect(assertCanViewPatientRecords(d2, p1.userId)).resolves.toBeUndefined()
  })

  it('FORBIDS a doctor whose only appointment was Cancelled', async () => {
    expect(await doctorHasLinkToPatient(d1.userId, p2.userId)).toBe(false)
    await expect(assertCanViewPatientRecords(d1, p2.userId))
      .rejects.toBeInstanceOf(ForbiddenError)
  })

  it('FORBIDS a doctor with no appointment at all', async () => {
    await expect(assertCanViewPatientRecords(d2, p2.userId))
      .rejects.toBeInstanceOf(ForbiddenError)
})

  it('lets an admin read anyone', async () => {
    await expect(assertCanViewPatientRecords(a, p2.userId)).resolves.toBeUndefined()
  })
})

afterAll(async () => {
  await cleanTestData()  
})
