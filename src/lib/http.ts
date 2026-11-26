import { notFound } from 'next/navigation'
import { ForbiddenError } from '@/lib/auth/guards'

export async function orNotFound<T>(work: Promise<T>): Promise<T> {
    try {
        return await work
    } catch (e) {
        if (e instanceof ForbiddenError) notFound()   // note: called in the catch, not inside the try
        throw e
    }
}
