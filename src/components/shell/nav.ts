// src/components/shell/nav.ts
import type { Role } from '@/generated/prisma/client'

export type NavItem = { href: string; label: string }

export const ROOT: Record<Role, string> = {
    PATIENT: '/patient',
    DOCTOR: '/doctor',
    ADMIN: '/admin',
}

export const NAV: Record<Role, NavItem[]> = {
    PATIENT: [
        { href: '/patient', label: 'Dashboard' },
        { href: '/patient/vitals', label: 'Vitals' },
        { href: '/patient/appointments', label: 'Appointments' },
        { href: '/patient/alerts', label: 'Alerts' },
    ],
    DOCTOR: [
        { href: '/doctor', label: 'Dashboard' },
        { href: '/doctor/appointments', label: 'Appointments' },
        { href: '/doctor/patients', label: 'Patients' },
        { href: '/doctor/alerts', label: 'Alerts' },
    ],
    ADMIN: [
        { href: '/admin/doctors', label: 'Doctors' },
        { href: '/admin/audit', label: 'Audit log' },
    ],
}
