"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { isActivePath } from "@/lib/nav"
import { adminGroups, childBadge, isGroupActive, type AdminBadges } from "./admin-links"
import { CountBadge } from "./count-badge"

// Second row: the pages inside the current group (Orders, Products, Banners...).
// Hidden on the Dashboard and for groups that have only one page.
export function AdminSubNav({ badges = {} }: { badges?: AdminBadges }) {
    const pathname = usePathname()
    const group = adminGroups.find((g) => isGroupActive(g, pathname))
    if (!group || group.children.length < 2) return null

    return (
        <nav aria-label={`${group.label} pages`} className="hidden border-t md:block">
            <ul className="mx-auto flex max-w-7xl gap-6 px-4 sm:px-6">
                {group.children.map((c) => {
                    const active = isActivePath(pathname, c.href, c.exact)
                    return (
                        <li key={c.href}>
                            <Link
                                href={c.href}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                    "flex items-center gap-2 border-b-2 py-3 text-sm font-medium transition-colors",
                                    active
                                        ? "border-primary text-foreground"
                                        : "border-transparent text-muted-foreground hover:text-foreground",
                                )}
                            >
                                {c.label}
                                <CountBadge count={childBadge(c, badges)} />
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}