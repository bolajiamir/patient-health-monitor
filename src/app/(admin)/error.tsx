'use client'

export default function ErrorPage({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    return (
        <div role="alert" className="space-y-3 rounded-lg border border-red-300 bg-red-50 p-4">
            <h1 className="font-semibold text-red-900">Something went wrong</h1>
            <p className="text-sm text-red-900">We couldn't load this page. You can try again.</p>
            {error.digest && <p className="text-xs text-red-800">Reference: {error.digest}</p>}
            <button onClick={reset} className="rounded bg-red-900 px-3 py-2 text-sm text-white">
                Try again
            </button>
        </div>
    )
}
