import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { randomUUID } from 'node:crypto'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@/generated/prisma/client' 

const adapter = new PrismaPg({connectionString: process.env.DATABASE_URL})

const db = new PrismaClient({adapter})

const TEST_PASSWORD = 'password123' //dev only

type PatientSeed  = { firstName: string; lastName: string; dateOfBirth?: Date; phone?: string }
type DoctorSeed   = { firstName: string; lastName: string; specialty: string; }
type AdminSeed    = { firstName: string; lastName: string }

const PASSWORD_HASH = await bcrypt.hash(TEST_PASSWORD, 12)

async function createPatient(email: string, p: PatientSeed) {
  const id = randomUUID()
  return db.user.create({
    data: {
      id,
      email,
      role: 'PATIENT',
      passwordHash: PASSWORD_HASH,
      patient: { create: { ...p } },   
    },
  })
}

async function createDoctor(email: string, d: DoctorSeed) {
  const id = randomUUID()
  return db.user.create({
    data: {
      id,
      email,
      role: 'DOCTOR',
      passwordHash: PASSWORD_HASH,
      doctor: { create: { ...d } },
    },
  })
}

async function createAdmin(email: string, a: AdminSeed) {
  const id = randomUUID()
  return db.user.create({
    data: { id, email, role: 'ADMIN', passwordHash: PASSWORD_HASH, admin: { create: { ...a } } },
  })
}

async function main() {
  // children first 
  await db.healthRecord.deleteMany()
  await db.appointment.deleteMany()
  await db.patient.deleteMany()
  await db.doctor.deleteMany()
  await db.admin.deleteMany()
  await db.user.deleteMany()


  const alice = await createPatient('alice@example.com', {
    firstName: 'Alice', lastName: 'Mensah', dateOfBirth: new Date('1988-04-12'),
  })
  const bob = await createPatient('bob@example.com', {
    firstName: 'Bob', lastName: 'Okafor', dateOfBirth: new Date('1975-11-30'),
  })
  const chen = await createDoctor('chen@example.com',  {
    firstName: 'Wei', lastName: 'Chen', specialty: 'Cardiology'
  })
  const patel = await createDoctor('patel@example.com',  {
    firstName: 'Anita', lastName: 'Patel', specialty: 'Endocrinology', 
  })
  await createAdmin('admin@example.com', {
    firstName: 'Sam', lastName: 'Rivera',
  })

  const now = Date.now()
  const day = 86_400_000


  await db.appointment.createMany({
    data: [
      { patientId: alice.id, doctorId: chen.id, status: 'Confirmed',
        appointmentDateTime: new Date(now + 3 * day),
        reasonsForVisit: 'Blood pressure review' },
      { patientId: bob.id, doctorId: chen.id, status: 'Cancelled',
        appointmentDateTime: new Date(now - 10 * day),
        reasonsForVisit: 'Chest pain consult' },
      { patientId: alice.id, doctorId: patel.id, status: 'Completed',
        appointmentDateTime: new Date(now - 30 * day),
        reasonsForVisit: 'Thyroid follow-up' },
    ],
  })

  await db.healthRecord.createMany({
    data: [
      { patientId: alice.id, systolic: 118, diastolic: 76, heartRate: 68,
        temperature: 36.6, recordedAt: new Date(now - 2 * day), status: 'Normal' },
      { patientId: alice.id, systolic: 158, diastolic: 98, heartRate: 92,
        temperature: 37.1, recordedAt: new Date(now - 1 * day), status: 'Warning' },
      { patientId: bob.id, systolic: 186, diastolic: 122, heartRate: 101,
        temperature: 37.4, recordedAt: new Date(now - 1 * day), status: 'Critical' },
    ],
  })

  console.log('Seeded. Password for all dev accounts:', TEST_PASSWORD)
}


main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => db.$disconnect())
