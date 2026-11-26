'use server'

import { revalidatePath } from 'next/cache'
import { raiseAlertSchema } from '@/lib/validation/alerts'
import { raiseAlert } from '@/lib/data/alerts'
import { ForbiddenError } from '@/lib/auth/guards'

export type AlertState = {
    ok: boolean
    formError?: string
    fieldErrors?: Record<string, string[]>
    values?: { message: string; severity: string }
}

function echo(formData: FormData) {
    return {
        message: String(formData.get('message') ?? ''),
        severity: String(formData.get('severity') ?? '')
    }
}

export async function raiseAlertAction(_prev: AlertState, formData: FormData):
    Promise<AlertState> {
    const parsed = raiseAlertSchema.safeParse(Object.fromEntries(formData))
    if (!parsed.success) {
        const fieldErrors: Record<string, string[]> = {}
        for (const issue of parsed.error.issues) {
            const key = issue.path.length ? String(issue.path[0]) : 'form'
                ; (fieldErrors[key] ??= []).push(issue.message)
        }

        return { ok: false, fieldErrors, values: echo(formData) }
    }

    try {
        await raiseAlert(parsed.data)
        revalidatePath('/patient/alerts')
        return { ok: true }
    } catch (e) {
        if (e instanceof ForbiddenError) return { ok: false, formError: 'only patients can raise alerts' }
        console.error(e)
        return { ok: false, formError: 'Something went wrong', values: echo(formData) }
    }
}
