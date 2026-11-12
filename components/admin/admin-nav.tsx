"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { isActivePath } from "@/lib/nav"
import {
    adminDashboard,
    adminGroups,
    groupBadge,
    groupHref,
    isGroupActive,
    type AdminBadges,
} from "./admin-links"
import { CountBadge } from "./count-badge"

const itemClass = (active: boolean) =>
    cn(
        "flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        active ? "bg-accent text-primary" : "text-muted-foreground hover:bg-accent hover:text-foreground",
    )

// Top bar: Dashboard, Shop, Sessions, Workshops
export function AdminNav({ badges = {} }: { badges?: AdminBadges }) {
    const pathname = usePathname()
    const dashActive = isActivePath(pathname, adminDashboard.href, adminDashboard.exact)
    const DashIcon = adminDashboard.icon

    return (
        <ul className="hidden items-center gap-1 md:flex">
            <li>
                <Link
                    href={adminDashboard.href}
                    aria-current={dashActive ? "page" : undefined}
                    className={itemClass(dashActive)}
                >
                    <DashIcon className="size-4" aria-hidden />
                    {adminDashboard.label}
                </Link>
            </li>

            {adminGroups.map((g) => {
                const active = isGroupActive(g, pathname)
                const Icon = g.icon
                return (
                    <li key={g.key}>
                        <Link
                            href={groupHref(g)}
                            aria-current={active ? "page" : undefined}
                            className={itemClass(active)}
                        >
                            <Icon className="size-4" aria-hidden />
                            {g.label}
                            <CountBadge count={groupBadge(g, badges)} />
                        </Link>
                    </li>
                )
            })}
        </ul>
    )
}