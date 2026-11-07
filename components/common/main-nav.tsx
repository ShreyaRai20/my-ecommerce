"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { isActivePath } from "@/lib/nav"

type NavLink = { href: string; label: string }

export function MainNav({ links }: { links: NavLink[] }) {
    const pathname = usePathname()

    return (
        <ul className="hidden items-center gap-1 md:flex">
            {links.map((l) => {
                const active = isActivePath(pathname, l.href)
                return (
                    <li key={l.href}>
                        <Link
                            href={l.href}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                                active
                                    ? "bg-accent text-primary"
                                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                            )}
                        >
                            {l.label}
                        </Link>
                    </li>
                )
            })}
        </ul>
    )
}