import Link from "next/link";
import { Suspense } from "react";
import { Show, UserButton } from "@clerk/nextjs";
import { Menu, Moon, Search, ShoppingBag } from "lucide-react";
import { Button } from "../ui/button";
import { ThemeToggle } from "./theme-toggle";
import { MobileMenu } from "./mobile-menu";

const links = [
    { href: "/sessions", label: "Sessions" },
    { href: "/shop", label: "Shop" },
    { href: "/workshops", label: "Workshops" },
    { href: "/about", label: "About" },
];

export default function Navbar() {
    return (
        <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
            <nav
                aria-label="Main"
                className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-6 sm:px-6"
            >
                {/* Hamburger (mobile) */}
                <Suspense
                    fallback={
                        <Button
                            variant="ghost"
                            size="icon"
                            className="md:hidden"
                            aria-label="Open menu"
                            disabled
                        >
                            <Menu />
                        </Button>
                    }
                >
                    <MobileMenu links={links} />
                </Suspense>

                {/* Logo */}
                <Link
                    href="/"
                    className="flex items-center gap-2 font-heading text-lg font-bold sm:text-xl"
                >
                    <Moon className="size-6 fill-primary text-primary" aria-hidden />
                    <span className="hidden min-[380px]:inline">Dr. Geetanjali Saxena</span>
                </Link>

                {/* Links (desktop) */}
                <ul className="hidden items-center gap-1 md:flex">
                    {links.map((l) => (
                        <li key={l.href}>
                            <Link
                                href={l.href}
                                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                            >
                                {l.label}
                            </Link>
                        </li>
                    ))}
                </ul>

                {/* Actions */}
                <div className="ml-auto flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Search"
                        className="hidden md:inline-flex"
                    >
                        <Search />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Cart"
                        nativeButton={false}
                        render={<Link href="/cart" />}
                    >
                        <ShoppingBag />
                    </Button>

                    <Suspense fallback={<div className="size-7 rounded-full bg-muted" />}>
                        <ThemeToggle />
                        <Show when="signed-in">
                            <UserButton />
                        </Show>
                        <Show when="signed-out">
                            <Button
                                variant="ghost"
                                className="hidden md:inline-flex"
                                nativeButton={false}
                                render={<Link href="/auth/sign-in" />}
                            >
                                Sign in
                            </Button>
                            <Button
                                className="hidden md:inline-flex"
                                nativeButton={false}
                                render={<Link href="/auth/sign-up" />}
                            >
                                Sign up
                            </Button>
                        </Show>
                    </Suspense>
                </div>
            </nav>
        </header>
    );
}