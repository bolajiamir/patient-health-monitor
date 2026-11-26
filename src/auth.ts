import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { db } from '@/lib/db'
import type { Role } from '@/generated/prisma/client'

const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 12)

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(8).max(200),
})


export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: 'jwt' },   // Credentials provider requires JWT sessions
  pages: { signIn: '/login' },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw)
        if (!parsed.success) return null
        const { email, password } = parsed.data

        const user = await db.user.findUnique({
          where: { email },
          select: {
            id: true, email: true, passwordHash: true, role: true, isActive: true,
            patient: { select: { firstName: true, lastName: true } },
            doctor:  { select: { firstName: true, lastName: true } },
            admin:   { select: { firstName: true, lastName: true } },
          },
        })

        if (!user || !user.isActive) {
          await bcrypt.compare(password, DUMMY_HASH)
          return null
        }

        const ok = await bcrypt.compare(password, user.passwordHash)
        if (!ok) return null

        // `role` is a Postgres enum, so Prisma already types it as
        // 'PATIENT' | 'DOCTOR' | 'ADMIN'. No runtime guard needed —
        // that's the guarantee SQLite couldn't give you.
        const profile = user.patient ?? user.doctor ?? user.admin

        return {
          id: user.id,
          email: user.email,
          role: user.role,
          name: profile ? `${profile.firstName} ${profile.lastName}` : user.email,
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.userId = user.id
        token.role = user.role
      }
      return token
    },
    session({ session, token }) {
      session.user.userId = token.userId as string
      session.user.role = token.role as Role
      return session
    },
  },
})
