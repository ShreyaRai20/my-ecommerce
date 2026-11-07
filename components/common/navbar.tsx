import Link from "next/link";
import { Suspense } from "react";
import { Menu, Moon, Search } from "lucide-react";   // re-add 
import { Button } from "../ui/button";
import { ThemeToggle } from "./theme-toggle";
import { MobileMenu } from "./mobile-menu";
import { CartButton } from "./cart-button";
import { AdminNav } from "../admin/admin-nav";
import { MainNav } from "./main-nav";
import { Show, UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";

const links = [
    { href: "/sessions", label: "Sessions" },
    { href: "/shop", label: "Shop" },
    { href: "/workshops", label: "Workshops" },
    { href: "/about", label: "About" },
];

function NavbarSkeleton() {
    return (
        <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
            <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-6 sm:px-6">
                <div className="h-6 w-48 animate-pulse rounded bg-muted" />
                <div className="ml-auto size-7 animate-pulse rounded-full bg-muted" />
            </div>
        </header>
    );
}

async function NavbarContent() {
    const { userId, sessionClaims } = await auth();
    const isAdmin = !!userId && sessionClaims?.metadata?.role === "admin";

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
                    <MobileMenu links={links} isAdmin={isAdmin} />
                </Suspense>

                {/* Logo */}
                <Link
                    href="/"
                    className="flex items-center gap-2 font-heading text-lg font-bold sm:text-xl"
                >
                    <Moon className="size-6 fill-primary text-primary" aria-hidden />
                    <span className="hidden min-[380px]:inline">Dr. Geetanjali Saxena</span>
                </Link>

                <Show when="signed-in">
                    {isAdmin ? <AdminNav /> : <MainNav links={links} />}
                </Show>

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
                    <CartButton />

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

export default function Navbar() {
    return (
        <Suspense fallback={<NavbarSkeleton />}>
            <NavbarContent />
        </Suspense>
    );
}