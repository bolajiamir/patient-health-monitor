'use server'

import { revalidatePath } from 'next/cache'
import { acknowledgeAlert, resolveAlert } from '@/lib/data/alerts'
import { ConflictError, ForbiddenError } from '@/lib/auth/guards'

export async function acknowledgeAlertAction(formData: FormData) {
  const alertId = String(formData.get('alertId') ?? '')

  if (!alertId) return

  try {
    await acknowledgeAlert(alertId)
  } catch (e) {
    if (!(e instanceof ForbiddenError || e instanceof ConflictError)) throw e
  }

  revalidatePath('doctor/alerts')
}

export async function resolveAlertAction(formData: FormData) {
  const alertId = String(formData.get('alertId') ?? '')
  if (!alertId) return

  try {
    await resolveAlert(alertId)
  } catch (e) {
    if (!(e instanceof ForbiddenError || e instanceof ConflictError)) throw e
  }

  revalidatePath('doctor/alerts')
}
