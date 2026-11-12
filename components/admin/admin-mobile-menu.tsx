"use client"

import { useEffect, useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { UserButton } from "@clerk/nextjs"
import { Menu, Moon } from "lucide-react"
import { Button } from "../ui/button"
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "../ui/sheet"
import { ThemeToggle } from "../common/theme-toggle"
import { cn } from "@/lib/utils"
import { isActivePath } from "@/lib/nav"
import { adminDashboard, adminGroups, childBadge, type AdminBadges } from "./admin-links"
import { CountBadge } from "./count-badge"

function MenuLink({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
    return (
        <SheetClose
            nativeButton={false}
            render={
                <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                        "flex w-full items-center gap-3 rounded-md px-3 py-3 text-base font-medium transition-colors hover:bg-accent",
                        active ? "bg-accent text-primary" : "text-muted-foreground hover:text-foreground",
                    )}
                />
            }
        >
            {children}
        </SheetClose>
    )
}

export function AdminMobileMenu({ badges = {} }: { badges?: AdminBadges }) {
    const [open, setOpen] = useState(false)
    const pathname = usePathname()
    const DashIcon = adminDashboard.icon

    useEffect(() => {
        setOpen(false)
    }, [pathname])

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" />}>
                <Menu />
            </SheetTrigger>

            <SheetContent side="left" className="flex w-[85%] max-w-sm flex-col gap-0 p-0">
                <SheetHeader className="border-b p-4">
                    <SheetTitle className="flex items-center gap-2 font-heading text-lg font-bold">
                        <Moon className="size-5 fill-primary text-primary" aria-hidden />
                        Dr. Geetanjali Saxena
                    </SheetTitle>
                    <SheetDescription className="sr-only">Admin navigation</SheetDescription>
                </SheetHeader>

                <nav aria-label="Admin mobile" className="flex-1 overflow-y-auto p-2">
                    <MenuLink
                        href={adminDashboard.href}
                        active={isActivePath(pathname, adminDashboard.href, adminDashboard.exact)}
                    >
                        <DashIcon className="size-5" aria-hidden />
                        {adminDashboard.label}
                    </MenuLink>

                    {adminGroups.map((g) => (
                        <section key={g.key} aria-labelledby={`mobile-${g.key}`}>
                            <h2
                                id={`mobile-${g.key}`}
                                className="px-3 pb-1 pt-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                            >
                                {g.label}
                            </h2>
                            <ul className="flex flex-col gap-1">
                                {g.children.map((c) => (
                                    <li key={c.href}>
                                        <MenuLink href={c.href} active={isActivePath(pathname, c.href, c.exact)}>
                                            <span className="flex-1 pl-8">{c.label}</span>
                                            <CountBadge count={childBadge(c, badges)} />
                                        </MenuLink>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </nav>

                <SheetFooter className="flex-row items-center justify-between border-t p-4">
                    <SheetClose nativeButton={false} render={<Link href="/" className="text-sm font-medium" />}>
                        View store
                    </SheetClose>
                    <ThemeToggle />
                    <UserButton />
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}