"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Show } from "@clerk/nextjs";
import { Menu, Moon, Search } from "lucide-react";
import { Button } from "../ui/button";
import {
    Sheet, SheetClose, SheetContent, SheetDescription,
    SheetFooter, SheetHeader, SheetTitle, SheetTrigger,
} from "../ui/sheet";
import { cn } from "@/lib/utils";
import { isActivePath } from "@/lib/nav";
import { adminLinks } from "../admin/admin-links";

type NavLink = { href: string; label: string };

const itemClass = (active: boolean) =>
    cn(
        "flex w-full items-center gap-2 rounded-md px-3 py-3 text-base font-medium transition-colors hover:bg-accent",
        active
            ? "bg-accent text-primary"
            : "text-muted-foreground hover:text-foreground",
    );

export function MobileMenu({
    links,
    isAdmin = false,
}: {
    links: NavLink[];
    isAdmin?: boolean;
}) {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
                render={
                    <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" />
                }
            >
                <Menu />
            </SheetTrigger>

            <SheetContent side="left" className="flex w-[85%] max-w-sm flex-col gap-0 p-0">
                <SheetHeader className="border-b p-4">
                    <SheetTitle className="flex items-center gap-2 font-heading text-lg font-bold">
                        <Moon className="size-5 fill-primary text-primary" aria-hidden />
                        Dr. Geetanjali Saxena
                    </SheetTitle>
                    <SheetDescription className="sr-only">Main site navigation</SheetDescription>
                </SheetHeader>

                <nav aria-label="Mobile" className="flex-1 overflow-y-auto p-2">
                    <ul className="flex flex-col gap-1">
                        {isAdmin ? (
                            adminLinks.map(({ href, label, icon: Icon, exact }) => {
                                const active = isActivePath(pathname, href, exact);
                                return (
                                    <li key={href}>
                                        <SheetClose
                                            nativeButton={false}
                                            render={
                                                <Link
                                                    href={href}
                                                    aria-current={active ? "page" : undefined}
                                                    className={itemClass(active)}
                                                />
                                            }
                                        >
                                            <Icon className="size-4" aria-hidden />
                                            {label}
                                        </SheetClose>
                                    </li>
                                );
                            })
                        ) : (
                            <>
                                {links.map((l) => {
                                    const active = isActivePath(pathname, l.href);
                                    return (
                                        <li key={l.href}>
                                            <SheetClose
                                                nativeButton={false}
                                                render={
                                                    <Link
                                                        href={l.href}
                                                        aria-current={active ? "page" : undefined}
                                                        className={itemClass(active)}
                                                    />
                                                }
                                            >
                                                {l.label}
                                            </SheetClose>
                                        </li>
                                    );
                                })}
                                <li>
                                    <SheetClose
                                        nativeButton={false}
                                        render={
                                            <Link
                                                href="/search"
                                                aria-current={pathname === "/search" ? "page" : undefined}
                                                className={itemClass(pathname === "/search")}
                                            />
                                        }
                                    >
                                        <Search className="size-4" aria-hidden />
                                        Search
                                    </SheetClose>
                                </li>
                            </>
                        )}
                    </ul>
                </nav>

                <Show when="signed-out">
                    {/* footer unchanged */}
                </Show>
            </SheetContent>
        </Sheet>
    );
}