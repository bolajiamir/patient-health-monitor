// src/lib/auth/password.ts
import bcrypt from 'bcryptjs'   // or 'bcrypt', whichever your project already uses

// Cheap in tests so fixtures and admin tests stay fast; strong everywhere else.
const COST = process.env.NODE_ENV === 'test' ? 4 : 12

export function hashPassword(plain: string) {
    return bcrypt.hash(plain, COST)
}

export function verifyPassword(plain: string, hash: string) {
    return bcrypt.compare(plain, hash)
}
