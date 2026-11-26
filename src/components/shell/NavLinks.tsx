// src/components/shell/NavLinks.tsx
'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { NavItem } from './nav'

export function NavLinks({ items, rootHref }: { items: NavItem[]; rootHref: string }) {
    const pathname = usePathname()

    return (
        <nav aria-label="Main" className="overflow-x-auto">
            <ul className="flex gap-1 whitespace-nowrap">
                {items.map(item => {
                    // The dashboard link matches only its exact path; otherwise /patient would
                    // light up on every page under /patient/…
                    const active =
                        item.href === rootHref
                            ? pathname === rootHref
                            : pathname === item.href || pathname.startsWith(item.href + '/')

                    return (
                        <li key={item.href}>
                            <Link
                                href={item.href}
                                aria-current={active ? 'page' : undefined}
                                className={`block rounded px-3 py-2 text-sm ${active ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-100'
                                    }`}
                            >
                                {item.label}
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}
