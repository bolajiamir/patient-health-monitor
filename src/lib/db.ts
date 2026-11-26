import 'server-only'

import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@/generated/prisma/client'

const connectionString = process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL
if (!connectionString) throw new Error('DATABASE_URL IS NOT SET')

const adapter = new PrismaPg({connectionString})
const globalForPrisma = globalThis as unknown as {Prisma?: PrismaClient}
export const db = globalForPrisma.Prisma ?? new PrismaClient({adapter})

if (process.env.NODE_ENV !== 'production') globalForPrisma.Prisma = db
