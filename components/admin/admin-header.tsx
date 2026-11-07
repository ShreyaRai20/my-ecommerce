import Link from "next/link";
import { Suspense } from "react";
import { Moon, Store } from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import { Button } from "../ui/button";
import { ThemeToggle } from "../common/theme-toggle";
import { AdminNav } from "./admin-nav";
import { AdminMobileMenu } from "./admin-mobile-menu";

export function AdminHeader() {
    return (
        <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
            <nav
                aria-label="Admin"
                className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-6 sm:px-6"
            >
                <AdminMobileMenu />

                <Link
                    href="/admin"
                    className="flex items-center gap-2 font-heading text-lg font-bold sm:text-xl"
                >
                    <Moon className="size-6 fill-primary text-primary" aria-hidden />
                    <span className="hidden min-[380px]:inline">Dr. Geetanjali Saxena</span>
                </Link>

                <AdminNav />

                <div className="ml-auto flex items-center gap-2">
                    <Button
                        variant="ghost"
                        className="hidden md:inline-flex"
                        nativeButton={false}
                        render={<Link href="/" />}
                    >
                        <Store /> View store
                    </Button>
                    <ThemeToggle />
                    <UserButton />
                </div>
            </nav>
        </header>
    );
}