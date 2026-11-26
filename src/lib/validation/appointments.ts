import { z } from 'zod'

export const bookAppointmentsSchema = z.object({
  doctorId: z.uuid(),
  appointmentDateTime: z.coerce.date(),
  reasonsForVisit: z.string().trim().min(3, 'Please give a short reason').max(500)
})

export type BookAppointmentInput = z.infer<typeof bookAppointmentsSchema> 
