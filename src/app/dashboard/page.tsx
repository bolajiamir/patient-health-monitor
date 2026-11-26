import { redirect } from 'next/navigation'
import {requireViewer} from '@/lib/auth/session'

export default async function DashboardRouter() {
  const viewer = await requireViewer()
  const home  = {PATIENT: '/patient', DOCTOR: '/doctor', ADMIN: '/admin'} as const
  redirect(home[viewer.role])
}
