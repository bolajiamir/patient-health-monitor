import Link from 'next/link'
import type { ReactNode } from 'react'

export function Card({ title, href, linkLabel = 'View all', children }: {
  title: string; href?: string; linkLabel?: string; children: ReactNode
}) {
  return (
    <section className="rounded-lg border p-4 space-y-3">
      <header className="flex items-baseline justify-between">
        <h2 className="font-semibold">{title}</h2>
        {href && <Link href={href} className="text-sm underline">{linkLabel}</Link>}
      </header>
      {children}
    </section>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-gray-600">{children}</p>
}

export function PanelSkeleton({ title }: { title: string }) {
  return (
    <Card title={title}>
      <div className="space-y-2 animate-pulse" aria-busy="true">
        <div className="h-4 w-3/4 rounded bg-gray-200" />
        <div className="h-4 w-1/2 rounded bg-gray-200" />
      </div>
    </Card>
  )
}
