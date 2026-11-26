import { randomUUID } from 'node:crypto'
import { db } from '@/lib/db'
import type { Viewer } from '@/lib/auth/session'
import type { AppointmentStatus } from '@/generated/prisma/client'

type Role = 'PATIENT' | 'DOCTOR' | 'ADMIN'

// Everything this test run created, so cleanup removes only our own rows.
const createdUserIds: string[] = []

// Creates a User plus the matching profile row. Patient, Doctor and Admin all
// share their primary key with User (id = user id), so one id serves as both.

type AccountSpec = {
  id: string
  email: string
  role: Role
  firstName: string
  lastName: string
}

export function buildAccount(role: Role): AccountSpec {
  const id = randomUUID()
  const tag = id.slice(0, 8)
  return {
    id,
    email: `test-${tag}@example.test`,
    role,
    firstName: 'Test',
    lastName: `${role}-${tag}`,
  }
}

async function persistAccount(a: AccountSpec) {
  await db.user.create({
    data: {
      id: a.id,
      email: a.email,
      passwordHash: 'not-a-real-hash',
      role: a.role,
    },
  })

  const profile = {id: a.id, firstName: a.firstName, lastName: a.lastName }

  if (a.role === 'PATIENT') await db.patient.create({ data: profile })
  if (a.role === 'DOCTOR') await db.doctor.create({ data: {...profile, specialty: 'General Practice'}})
  if (a.role === 'ADMIN') await db.admin.create({ data: profile})
}

function toViewer(a: AccountSpec): Viewer {
  return {userId: a.id, email: a.email, role: a.role}
}


export async function makeUser(role: Role): Promise<Viewer> {
  const account = buildAccount(role)

  createdUserIds.push(account.id)
  await persistAccount(account)

  const check = await db.user.findUnique({ where: { id: account.id }, select: { id: true } })
  if (!check) throw new Error(`makeUser: ${role} ${account.id} is not readable right after insert`)

  return toViewer(account)
}
// Fixture appointments are inserted directly, bypassing bookAppointment(). That is
// deliberate: they are test *setup*, not the behaviour under test, so they must not be
// blocked by the "future / on a slot / inside clinic hours" rules.
//
// Each call gets its own 30-minute slot so the partial unique index
// (one non-cancelled appointment per doctor per slot) can never collide between fixtures.
// The base dates are far from "now" so they also never collide with slots that the
// tests book through the real function.
let slotCounter = 0
const SLOT_MS = 30 * 60_000
const FUTURE_BASE = Date.UTC(2031, 0, 6, 9, 0)   // a Monday, on a :00 boundary
const PAST_BASE = Date.UTC(2020, 0, 6, 9, 0)

export async function makeAppointment(
  patient: Viewer,
  doctor: Viewer,
  status: AppointmentStatus,
  when?: Date,
) {
  const offset = slotCounter++ * SLOT_MS
  const appointmentDateTime =
    when ?? new Date((status === 'Completed' ? PAST_BASE : FUTURE_BASE) + offset)

  return db.appointment.create({
    data: {
      patientId: patient.userId,
      doctorId: doctor.userId,
      appointmentDateTime,
      reasonsForVisit: 'test fixture',
      status,
    },
    select: { id: true, status: true, appointmentDateTime: true },
 })
}

// Deletes children before parents, so cleanup works even if a foreign key
// does not cascade. Keyed on the ids tracked above, so it never touches data
// that was not created by this run.
export async function cleanTestData() {
  if (createdUserIds.length === 0) return
  const ids = createdUserIds.splice(0)

  await db.alert.deleteMany({ where: { patientId: { in: ids } } })
  await db.appointment.deleteMany({
    where: { OR: [{ patientId: { in: ids } }, { doctorId: { in: ids } }] },
  })
  await db.healthRecord.deleteMany({ where: { patientId: { in: ids } } })
  await db.patient.deleteMany({ where: { id: { in: ids } } })
  await db.doctor.deleteMany({ where: { id: { in: ids } } })
  await db.admin.deleteMany({ where: { id: { in: ids } } })
  await db.user.deleteMany({ where: { id: { in: ids } } })
}
