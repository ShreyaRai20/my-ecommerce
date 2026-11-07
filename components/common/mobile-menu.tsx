"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Show } from "@clerk/nextjs";
import { Menu, Moon } from "lucide-react";
import { Button } from "../ui/button";
import {
    Sheet, SheetClose, SheetContent, SheetDescription,
    SheetFooter, SheetHeader, SheetTitle, SheetTrigger,
} from "../ui/sheet";
import { cn } from "@/lib/utils";
import { isActivePath } from "@/lib/nav";

export type MobileLink = { href: string; label: string; icon?: LucideIcon; exact?: boolean };

const itemClass = (active: boolean) =>
    cn(
        "flex w-full items-center gap-2 rounded-md px-3 py-3 text-base font-medium transition-colors hover:bg-accent",
        active ? "bg-accent text-primary" : "text-muted-foreground hover:text-foreground",
    );

export function MobileMenu({
    links,
    showAuthButtons = false,
}: {
    links: MobileLink[];
    showAuthButtons?: boolean;
}) {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
                render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu" />}
            >
                <Menu />
            </SheetTrigger>

            <SheetContent side="left" className="flex w-[85%] max-w-sm flex-col gap-0 p-0">
                <SheetHeader className="border-b p-4">
                    <SheetTitle className="flex items-center gap-2 font-heading text-lg font-bold">
                        <Moon className="size-5 fill-primary text-primary" aria-hidden />
                        Dr. Geetanjali Saxena
                    </SheetTitle>
                    <SheetDescription className="sr-only">Site navigation</SheetDescription>
                </SheetHeader>

                <nav aria-label="Mobile" className="flex-1 overflow-y-auto p-2">
                    <ul className="flex flex-col gap-1">
                        {links.map(({ href, label, icon: Icon, exact }) => {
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
                                        {Icon && <Icon className="size-4" aria-hidden />}
                                        {label}
                                    </SheetClose>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {showAuthButtons && (
                    <Show when="signed-out">
                        <SheetFooter className="border-t p-4">
                            <Button variant="outline" className="w-full" nativeButton={false} render={<Link href="/auth/sign-in" />}>
                                Sign in
                            </Button>
                            <Button className="w-full" nativeButton={false} render={<Link href="/auth/sign-up" />}>
                                Sign up
                            </Button>
                        </SheetFooter>
                    </Show>
                )}
            </SheetContent>
        </Sheet>
    );
}