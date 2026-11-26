import { it, expect } from 'vitest'
import { randomUUID } from 'node:crypto'
import { db } from '@/lib/db'

it('create then immediate read round-trip', async () => {
  const id = randomUUID()
  const email = `sanity-${id.slice(0, 8)}@example.test`

  await db.user.create({ data: { id, email, passwordHash: 'x', role: 'ADMIN' } })

  const viaId     = await db.user.findUnique({ where: { id }, select: { id: true } })
  const viaEmail  = await db.user.findUnique({ where: { email }, select: { id: true } })
  const viaCount  = await db.user.count({ where: { id } })
  const viaRaw    = await db.$queryRaw`select id from users where id = ${id}::uuid`
  const conn      = await db.$queryRaw`select current_database() as db, pg_backend_pid() as pid`
  console.log({ viaId, viaEmail, viaCount, viaRaw, conn })

  await db.user.deleteMany({ where: { id } })
  expect(viaId).not.toBeNull()
})
