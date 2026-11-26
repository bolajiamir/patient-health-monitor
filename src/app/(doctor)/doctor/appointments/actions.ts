'use server'

import { revalidatePath } from 'next/cache'
import {confirmAppointment, completeAppointment, cancelAppointment } from '@/lib/data/appointments'
import { ConflictError, ForbiddenError } from '@/lib/auth/guards'

async function run(formData: FormData, fn: (id: string) => Promise<void>){
  const id = String(formData.get('appointmentId') ?? '')
  try {await fn(id)}
  catch (e) {if (!(e instanceof ForbiddenError || e instanceof ConflictError)) throw e}
  revalidatePath('/doctor/appointments')
  revalidatePath('/doctor/patients')
  revalidatePath('/doctor')
}

export async function confirmAppointmentAction(fd: FormData) {
  await run(fd, confirmAppointment)
}

export async function completeAppointmentAction(fd: FormData) {
  await run(fd,completeAppointment)
}

export async function cancelAppointmentAction(fd: FormData ) {
  await run(fd, cancelAppointment)
}
