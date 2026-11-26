export default function Loading() {
    return (
        <div className="animate-pulse space-y-3" aria-busy="true">
            <div className="h-6 w-1/3 rounded bg-gray-200" />
            <div className="h-32 rounded bg-gray-200" />
        </div>
    )
}
