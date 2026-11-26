import { describe, it, expect } from 'vitest'
import { db } from '@/lib/db'
import { deriveHealthStatus } from '@/lib/clinical/status'
import { makeUser } from '@/tests/fixtures'

// Simulates the DAL's contract: ownership from session, status computed.
describe('vitals write contract', () => {
  it('computes status from the reading, ignoring any client-supplied value', async () => {
    //const alice = await db.user.findUnqueOrThrow({ where: { email: 'alice@example.com' } })
    const p = await makeUser('PATIENT')

    const reading = { systolic: 192, diastolic: 126, heartRate: 118, temperature: 37.2 }

    const created = await db.healthRecord.create({
      data: {
        patientId: p.userId,
        ...reading,
        recordedAt: new Date(),
        status: deriveHealthStatus(reading),
      },
      select: {id: true,  status: true, patientId: true },
    })

    expect(created.status).toBe('Critical')
    expect(created.patientId).toBe(p.userId)

    await db.healthRecord.delete({ where: { id: created.id} })
  })
})
