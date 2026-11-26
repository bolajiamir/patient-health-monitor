import Link from 'next/link'

// The wording is deliberately the same for "doesn't exist" and "not yours".
export function NotFoundPanel({ homeHref }: { homeHref: string }) {
    return (
        <div className="space-y-3">
            <h1 className="text-xl font-semibold">Page not found</h1>
            <p className="text-sm text-gray-700">
                This page doesn't exist, or you don't have access to it.
            </p>
            <Link href={homeHref} className="text-sm underline">Back to dashboard</Link>
        </div>
    )
}
