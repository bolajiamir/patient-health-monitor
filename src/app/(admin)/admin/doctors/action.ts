import { revalidatePath } from 'next/cache'
import { createDoctorSchema } from '@/lib/validation/admin'
import { createDoctor, setDoctorActive, resetDoctorPassword, EmailTakenError } from '@/lib/data/admin-users'
import { ForbiddenError } from '@/lib/auth/guards'


export type CreateDoctorState = {
    ok: boolean
    fieldErrors?: Record<string, string[]>
    formError?: string
    email?: string
    tempPassword?: string
}

export async function createDoctorAction(_prev: CreateDoctorState, formData: FormData): Promise<CreateDoctorState> {
    const parsed = createDoctorSchema.safeParse(Object.fromEntries(formData))
    if (!parsed.success) {
        const fieldErrors: Record<string, string[]> = {}
        for (const issue of parsed.error.issues) (fieldErrors[String(issue.path[0] ?? 'form')] ??= []).push(issue.message)
        return { ok: false, fieldErrors }
    }

    try {
        const { tempPassword } = await createDoctor(parsed.data)
        revalidatePath('/admin/doctors')
        return { ok: true, email: parsed.data.email, tempPassword }
    }
    catch (e) {
        if (e instanceof EmailTakenError) return { ok: false, fieldErrors: { email: ['That email is already registered'] } }
        if (e instanceof ForbiddenError) return { ok: false, formError: 'Admins Only' }
        console.error(e)
        return { ok: false, formError: 'Something went wrong' }
    }
}

export async function setDoctorActiveAction(formData: FormData) {
    const id = String(formData.get('doctorId') ?? '')
    const active = formData.get('active') === 'true'
    try { await setDoctorActive(id, active) }
    catch (e) { if (!(e instanceof ForbiddenError)) throw e }
    revalidatePath('/admin/doctors')
}


export async function resetPasswordAction(_prev: { tempPassword?: string }, formData: FormData) {
    const id = String(formData.get('doctorId') ?? '')
    try { return await resetDoctorPassword(id) }
    catch (e) { if (e instanceof ForbiddenError) return {}; throw e }
}
