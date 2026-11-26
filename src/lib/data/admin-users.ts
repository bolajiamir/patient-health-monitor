import 'server-only'
import { randomBytes } from 'node:crypto'
import { db } from '@/lib/db'
import { requireRole } from '@/lib/auth/session'
import { ForbiddenError } from '@/lib/auth/guards'
import { hashPassword } from '@/lib/auth/password'
import { recordAccess } from './audit'
import { Prisma } from '@/generated/prisma/client'

export class EmailTakenError extends Error { }

const newTempPassword = () => randomBytes(12).toString()

export async function listDoctorsForAdmin() {
    await requireRole('ADMIN')
    return db.doctor.findMany({
        orderBy: { lastName: 'asc' },
        select: {
            id: true, firstName: true, lastName: true, specialty: true,
            user: { select: { email: true, isActive: true } },
        }
    })
}

export async function createDoctor(input: {
    email: string; firstName: string; lastName: string; specialty: string
}) {
    const admin = await requireRole('ADMIN')
    const tempPassword = newTempPassword()
    const passwordHash = await hashPassword(tempPassword)
    let userId: string
    try {
        // One nested create = one atomic write: the User and its Doctor profile exist together or not at al
        const user = await db.user.create({
            data: {
                email: input.email,
                passwordHash,
                role: 'DOCTOR',
                doctor: {
                    create: {
                        firstName: input.firstName, lastName: input.lastName, specialty: input.specialty
                    },
                }
            },
            select: { id: true },
        })
        userId = user.id
    } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') throw new EmailTakenError
        throw e
    }

    await recordAccess(admin, 'DoctorCreated', userId)
    return { userId, tempPassword }

}

export async function setDoctorActive(doctorId: string, isActive: boolean) {
    const admin = await requireRole('ADMIN')

    const { count } = await db.user.updateMany({ where: { id: doctorId, role: 'DOCTOR' }, data: { isActive: isActive } })
    if (count === 0) throw new ForbiddenError()

    await recordAccess(admin, isActive ? 'UserReactivated' : 'UserDeactivated', doctorId)

}


export async function resetDoctorPassword(doctorId: string) {
    const admin = await requireRole('ADMIN')
    const tempPassword = newTempPassword()
    const { count } = await db.user.updateMany({
        where: { id: doctorId, role: 'DOCTOR' },
        data: { passwordHash: await hashPassword(tempPassword) },
    })
    if (count === 0) throw new ForbiddenError()
    await recordAccess(admin, 'PasswordReset', doctorId)
    return { tempPassword }
}
