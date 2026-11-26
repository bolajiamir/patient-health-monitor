import type { ZodError } from 'zod'

export type FieldErrors = Record<string, string[]>

// The state every form action returns. K = the names of the fields we echo back.
export type FormState<K extends string = never> = {
    ok: boolean
    formError?: string
    fieldErrors?: FieldErrors
    values?: Record<K, string>
}

/** Group zod issues by the first path segment, e.g. { message: ['Too short'] }. */
export function toFieldErrors(error: ZodError): FieldErrors {
    const out: FieldErrors = {}
    for (const issue of error.issues) {
        const key = issue.path.length ? String(issue.path[0]) : 'form'
            ; (out[key] ??= []).push(issue.message)
    }
    return out
}

/** Copy the named string fields from a submission so the form can refill itself. */
export function echoFields<K extends string>(formData: FormData, keys: readonly K[]): Record<K, string> {
    const out = {} as Record<K, string>
    for (const k of keys) {
        const v = formData.get(k)
        out[k] = typeof v === 'string' ? v : ''     // ignore File entries
    }
    return out
}
