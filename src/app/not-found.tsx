import { NotFoundPanel } from '@/components/states/NotFoundPanel'
import { Logo } from '@/components/brand/Logo'
export default function NotFound() {
    return (
        <main className="mx-auto max-w-sm space-y-6 px-4 py-16">
            <Logo href="/" />
            <NotFoundPanel homeHref="/" />
        </main>
    )
}

