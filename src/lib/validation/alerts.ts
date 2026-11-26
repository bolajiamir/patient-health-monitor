import { z } from 'zod'

export const raiseAlertSchema = z.object({
  message: z.string().trim().min(10, 'Please describe what is happening (at least 10 characters)').max(1000),
  severity: z.enum(['Low', 'Medium', 'High', 'Critical'])
})
