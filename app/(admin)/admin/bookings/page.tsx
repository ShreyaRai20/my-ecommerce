// app/(admin)/admin/bookings/page.tsx
import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { redirect } from "next/navigation"
import { CalendarCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { CancelBookingButton } from "@/components/admin/bookings/cancel-booking-button"
import { BOOKING_VIEWS, getAdminBookings, getBookingCounts, parseView, type BookingView } from "@/lib/admin-bookings"
import { dateHeading, dateKey, timeLabel } from "@/lib/availability"
import { getIsAdmin } from "@/lib/auth"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Bookings" }

type SearchParams = Promise<{ view?: string }>

const VIEW_LABEL: Record<BookingView, string> = {
    upcoming: "Upcoming",
    past: "Past",
    cancelled: "Cancelled",
}

const EMPTY_TEXT: Record<BookingView, { title: string; body: string }> = {
    upcoming: { title: "No upcoming bookings", body: "New bookings will appear here." },
    past: { title: "No past sessions yet", body: "Sessions that have finished will appear here." },
    cancelled: { title: "No cancelled bookings", body: "Cancelled bookings will appear here." },
}

const pill = {
    green: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-transparent",
    red: "bg-red-500/15 text-red-700 dark:text-red-400 border-transparent",
}

export default function AdminBookingsPage({ searchParams }: { searchParams: SearchParams }) {
    return (
        <div className="flex flex-col gap-8">
            <div>
                <h1 className="font-heading text-4xl font-bold tracking-tight">Bookings</h1>
                <p className="text-muted-foreground">Sessions customers have booked with you</p>
            </div>

            <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}>
                <BookingsContent searchParams={searchParams} />
            </Suspense>
        </div>
    )
}

async function BookingsContent({ searchParams }: { searchParams: SearchParams }) {
    if (!(await getIsAdmin())) redirect("/")

    const { view: viewParam } = await searchParams
    const view = parseView(viewParam)

    const [bookings, counts] = await Promise.all([getAdminBookings(view), getBookingCounts()])

    // Group by day (India time), keeping the query's order.
    const groups = new Map<string, { heading: string; items: typeof bookings }>()
    for (const b of bookings) {
        const key = dateKey(b.startsAt)
        if (!groups.has(key)) groups.set(key, { heading: dateHeading(b.startsAt), items: [] })
        groups.get(key)!.items.push(b)
    }

    return (
        <div className="flex flex-col gap-4">
            <nav aria-label="Filter bookings" className="flex flex-wrap gap-2">
                {BOOKING_VIEWS.map((v) => {
                    const active = v === view
                    return (
                        <Link
                            key={v}
                            href={v === "upcoming" ? "/admin/bookings" : `/admin/bookings?view=${v}`}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                                active ? "border-primary bg-primary/10 text-primary" : "text-muted-foreground hover:border-primary/40",
                            )}
                        >
                            {VIEW_LABEL[v]} <span className="ml-1 opacity-70">{counts[v]}</span>
                        </Link>
                    )
                })}
            </nav>

            {bookings.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-16 text-center">
                    <CalendarCheck className="size-10 text-muted-foreground" aria-hidden />
                    <p className="text-lg font-semibold">{EMPTY_TEXT[view].title}</p>
                    <p className="text-sm text-muted-foreground">{EMPTY_TEXT[view].body}</p>
                </div>
            ) : (
                [...groups.entries()].map(([key, group]) => (
                    <section key={key} className="overflow-hidden rounded-xl border bg-card">
                        <h2 className="border-b bg-accent/40 px-5 py-3 text-sm font-semibold">{group.heading}</h2>
                        <ul className="divide-y">
                            {group.items.map((b) => {
                                const range = `${timeLabel(b.startsAt)} to ${timeLabel(b.endsAt)}`
                                const cancelled = b.status === "CANCELLED"

                                return (
                                    <li key={b.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4">
                                        <div className="min-w-0 space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="font-medium">{range}</span>
                                                <Badge variant="outline">{b.mode === "ONLINE" ? "Online" : "In person"}</Badge>
                                                {cancelled ? (
                                                    <Badge className={pill.red}>Cancelled</Badge>
                                                ) : view === "past" ? (
                                                    <Badge className={pill.green}>Completed</Badge>
                                                ) : (
                                                    <Badge className={pill.green}>Confirmed</Badge>
                                                )}
                                            </div>

                                            <p className="font-semibold">{b.serviceTitle}</p>

                                            <p className="text-sm text-muted-foreground">
                                                {b.customerName} ·{" "}
                                                <a href={`tel:${b.phone}`} className="text-primary hover:underline">
                                                    {b.phone}
                                                </a>{" "}
                                                ·{" "}
                                                <a href={`mailto:${b.email}`} className="text-primary hover:underline">
                                                    {b.email}
                                                </a>
                                            </p>

                                            {b.notes && <p className="text-sm text-muted-foreground">Note: {b.notes}</p>}

                                            {cancelled && b.cancelledAt && (
                                                <p className="text-sm text-muted-foreground">
                                                    Cancelled by {b.cancelledBy === "ADMIN" ? "you" : "the customer"} on{" "}
                                                    {b.cancelledAt.toLocaleDateString("en-IN", {
                                                        dateStyle: "medium",
                                                        timeZone: "Asia/Kolkata",
                                                    })}
                                                </p>
                                            )}
                                        </div>

                                        {view === "upcoming" && (
                                            <CancelBookingButton
                                                id={b.id}
                                                summary={`${b.serviceTitle} for ${b.customerName}, ${group.heading}, ${range}`}
                                                customerName={b.customerName}
                                                customerPhone={b.phone}
                                            />
                                        )}
                                    </li>
                                )
                            })}
                        </ul>
                    </section>
                ))
            )}
        </div>
    )
}