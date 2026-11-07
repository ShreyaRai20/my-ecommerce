"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Show } from "@clerk/nextjs";
import { Menu, Moon, Search } from "lucide-react";
import { Button } from "../ui/button";
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "../ui/sheet";

type NavLink = { href: string; label: string };

export function MobileMenu({ links }: { links: NavLink[] }) {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();

    // Close the menu whenever the route changes
    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
                render={
                    <Button
                        variant="ghost"
                        size="icon"
                        className="md:hidden"
                        aria-label="Open menu"
                    />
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
                    <SheetDescription className="sr-only">
                        Main site navigation
                    </SheetDescription>
                </SheetHeader>

                <nav aria-label="Mobile" className="flex-1 overflow-y-auto p-2">
                    <ul className="flex flex-col gap-1">
                        {links.map((l) => {
                            const active =
                                pathname === l.href || pathname.startsWith(`${l.href}/`);
                            return (
                                <li key={l.href}>
                                    <SheetClose
                                        nativeButton={false}
                                        render={
                                            <Link
                                                href={l.href}
                                                aria-current={active ? "page" : undefined}
                                                className={
                                                    "flex w-full items-center rounded-md px-3 py-3 text-base font-medium transition-colors hover:bg-accent " +
                                                    (active
                                                        ? "bg-accent text-foreground"
                                                        : "text-muted-foreground hover:text-foreground")
                                                }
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
                                        className="flex w-full items-center gap-2 rounded-md px-3 py-3 text-base font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                                    />
                                }
                            >
                                <Search className="size-4" aria-hidden />
                                Search
                            </SheetClose>
                        </li>
                    </ul>
                </nav>

                <Show when="signed-out">
                    <SheetFooter className="border-t p-4">
                        <SheetClose
                            nativeButton={false}
                            render={<Link href="/auth/sign-up" />}
                            className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                        >
                            Sign up
                        </SheetClose>
                        <SheetClose
                            nativeButton={false}
                            render={<Link href="/auth/sign-in" />}
                            className="inline-flex h-10 w-full items-center justify-center rounded-md border px-4 text-sm font-medium transition-colors hover:bg-accent"
                        >
                            Sign in
                        </SheetClose>
                    </SheetFooter>
                </Show>
            </SheetContent>
        </Sheet>
    );
}