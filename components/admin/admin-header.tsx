import Link from "next/link"
import { Suspense } from "react"
import { Moon } from "lucide-react"
import { UserButton } from "@clerk/nextjs"
import { Button } from "../ui/button"
import { ThemeToggle } from "../common/theme-toggle"
import { getAdminBadges } from "@/lib/admin-badges"
import { AdminNav } from "./admin-nav"
import { AdminSubNav } from "./admin-subnav"
import { AdminMobileMenu } from "./admin-mobile-menu"
import type { AdminBadges } from "./admin-links"

// Shows the header straight away, then fills in the numbers once the database answers.
export function AdminHeader() {
    return (
        <Suspense fallback={<AdminHeaderView />}>
            <AdminHeaderWithBadges />
        </Suspense>
    )
}

async function AdminHeaderWithBadges() {
    const badges = await getAdminBadges().catch(() => ({}))
    return <AdminHeaderView badges={badges} />
}

function AdminHeaderView({ badges = {} }: { badges?: AdminBadges }) {
    return (
        <header className="sticky top-0 z-50 w-full border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
            <nav
                aria-label="Admin"
                className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-6 sm:px-6"
            >
                <AdminMobileMenu badges={badges} />

                <Link
                    href="/admin"
                    className="flex items-center gap-2 font-heading text-lg font-bold sm:text-xl"
                >
                    <Moon className="size-6 fill-primary text-primary" aria-hidden />
                    <span className="hidden min-[380px]:inline">Dr. Geetanjali Saxena</span>
                </Link>

                <AdminNav badges={badges} />

                <div className="ml-auto flex items-center gap-2">
                    <Button variant="ghost" className="hidden md:inline-flex" nativeButton={false} render={<Link href="/" />}>
                        View store
                    </Button>
                    <ThemeToggle />
                    <UserButton />
                </div>
            </nav>

            <AdminSubNav badges={badges} />
        </header>
    )
}