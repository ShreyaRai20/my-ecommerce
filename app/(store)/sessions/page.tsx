import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { CalendarX } from "lucide-react"
import { SessionCard } from "@/components/storefront/sessions/session-card"
import { getActiveServices } from "@/lib/services"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Book a session" }

type SearchParams = Promise<{ mode?: string }>

const FILTERS = [
    { value: undefined, label: "All" },
    { value: "in-person", label: "In person" },
    { value: "online", label: "Online" },
] as const

export default function SessionsPage({ searchParams }: { searchParams: SearchParams }) {
    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <h1 className="font-heading text-4xl font-bold tracking-tight">Book a session</h1>
            <p className="mb-6 mt-1 text-muted-foreground">
                In person or online. Pick a session to see open times.
            </p>

            <Suspense fallback={<SessionsSkeleton />}>
                <SessionsList searchParams={searchParams} />
            </Suspense>

            <p className="mt-8 text-sm text-muted-foreground">
                Times are shown in India Standard Time. You can cancel a booking from{" "}
                <Link href="/bookings" className="font-semibold text-foreground underline underline-offset-4">
                    My bookings
                </Link>
                .
            </p>
        </div>
    )
}

async function SessionsList({ searchParams }: { searchParams: SearchParams }) {
    const { mode } = await searchParams
    const filter = mode === "in-person" || mode === "online" ? mode : undefined

    const all = await getActiveServices()
    const services = all.filter((s) => {
        if (filter === "in-person") return s.mode === "IN_PERSON" || s.mode === "BOTH"
        if (filter === "online") return s.mode === "ONLINE" || s.mode === "BOTH"
        return true
    })

    return (
        <>
            <nav aria-label="Filter sessions" className="mb-6 flex flex-wrap gap-2">
                {FILTERS.map((f) => {
                    const active = f.value === filter
                    return (
                        <Link
                            key={f.label}
                            href={f.value ? `/sessions?mode=${f.value}` : "/sessions"}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                                active
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                            )}
                        >
                            {f.label}
                        </Link>
                    )
                })}
            </nav>

            {services.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-16 text-center">
                    <CalendarX className="size-10 text-muted-foreground" aria-hidden />
                    <p className="text-lg font-semibold">No sessions to show</p>
                    <p className="text-sm text-muted-foreground">
                        {filter ? "Try a different filter." : "Sessions will appear here soon."}
                    </p>
                </div>
            ) : (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {services.map((s) => (
                        <li key={s.id}>
                            <SessionCard service={s} />
                        </li>
                    ))}
                </ul>
            )}
        </>
    )
}

function SessionsSkeleton() {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-52 animate-pulse rounded-xl bg-muted" />
            ))}
        </div>
    )
}