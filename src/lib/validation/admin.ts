import { z } from 'zod'

export const createDoctorSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    firstName: z.string().trim().min(1).max(80),
    lastName: z.string().trim().min(1).max(80),
    specialty: z.string().trim().min(1).max(80),
})
