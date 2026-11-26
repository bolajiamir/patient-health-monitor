// src/proxy.ts
import { NextResponse } from 'next/server'
import { auth } from '@/auth'

const HOME = { PATIENT: '/patient', DOCTOR: '/doctor', ADMIN: '/admin' } as const
const AREAS = [
    ['/patient', 'PATIENT'],
    ['/doctor', 'DOCTOR'],
    ['/admin', 'ADMIN'],
] as const

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|txt|xml)$).*)',
    ],
}

export const proxy = auth(req => {
    const { pathname } = req.nextUrl
    const user = req.auth?.user
    const isPublic = pathname === '/login' || pathname.startsWith('/register')

    if (!user) {
        return isPublic ? NextResponse.next() : NextResponse.redirect(new URL('/login', req.url))
    }

    // Intervene ONLY when a signed-in user walks into a different role's area.
    const area = AREAS.find(([p]) => pathname === p || pathname.startsWith(p + '/'))?.[1]
    if (area && area !== user.role) {
        return NextResponse.redirect(new URL(HOME[user.role], req.url))
    }

    return NextResponse.next()
})
