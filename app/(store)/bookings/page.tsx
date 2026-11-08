import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { auth } from "@clerk/nextjs/server"
import { Button } from "@/components/ui/button"
import { BookingCard } from "@/components/storefront/bookings/booking-card"
import { loadBookings } from "@/lib/bookings"
import { cancelNotice } from "@/lib/constants/bookings"

export const metadata: Metadata = { title: "My bookings" }

export default function BookingsPage() {
    return (
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
            <header className="mb-8">
                <h1 className="font-heading text-4xl font-bold tracking-tight">My bookings</h1>
                <p className="mt-1 text-muted-foreground">
                    Times are shown in India Standard Time. You can cancel a booking up to {cancelNotice()} before it starts.
                </p>
            </header>
            <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-muted" />}>
                <BookingsList />
            </Suspense>
        </div>
    )
}

async function BookingsList() {
    const { userId, redirectToSignIn } = await auth()
    if (!userId) return redirectToSignIn()

    const { total, upcoming, past } = await loadBookings(userId)

    if (total === 0) {
        return (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed p-10 text-center">
                <p className="text-muted-foreground">You haven&apos;t booked a session yet.</p>
                <Button nativeButton={false} render={<Link href="/sessions" />}>
                    Book a session
                </Button>
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-10">
            <section aria-labelledby="upcoming-heading" className="flex flex-col gap-4">
                <h2 id="upcoming-heading" className="font-heading text-2xl font-bold">
                    Upcoming
                </h2>
                {upcoming.length ? (
                    upcoming.map((b) => <BookingCard key={b.id} booking={b} />)
                ) : (
                    <p className="text-muted-foreground">No upcoming bookings.</p>
                )}
            </section>

            {past.length > 0 && (
                <section aria-labelledby="past-heading" className="flex flex-col gap-4">
                    <h2 id="past-heading" className="font-heading text-2xl font-bold">
                        Past and cancelled
                    </h2>
                    {past.map((b) => (
                        <BookingCard key={b.id} booking={b} />
                    ))}
                </section>
            )}
        </div>
    )
}