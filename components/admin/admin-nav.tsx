"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { isActivePath } from "@/lib/nav"
import { adminLinks } from "./admin-links"

export function AdminNav() {
    const pathname = usePathname()

    return (
        <ul className="hidden items-center gap-1 md:flex">
            {adminLinks.map(({ href, label, icon: Icon, exact }) => {
                const active = isActivePath(pathname, href, exact)
                return (
                    <li key={href}>
                        <Link
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                                "flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                                active
                                    ? "bg-accent text-primary"
                                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                            )}
                        >
                            <Icon className="size-4" aria-hidden />
                            {label}
                        </Link>
                    </li>
                )
            })}
        </ul>
    )
}