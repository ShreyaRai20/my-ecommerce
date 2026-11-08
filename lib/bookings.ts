import { prisma } from "@/lib/prisma"
import { CANCEL_CUTOFF_MIN } from "@/lib/constants/bookings"
import type { BookingView } from "@/components/storefront/bookings/booking-card"

export async function loadBookings(userId: string) {
    const rows = await prisma.booking.findMany({
        where: { clerkUserId: userId },
        orderBy: { startsAt: "asc" },
    })

    const now = Date.now()
    const toView = (b: (typeof rows)[number], upcoming: boolean): BookingView => ({
        id: b.id,
        title: b.serviceTitle,
        startsAt: b.startsAt.toISOString(),
        durationMinutes: Math.round((b.endsAt.getTime() - b.startsAt.getTime()) / 60_000),
        mode: b.mode,
        status: b.status,
        upcoming,
        canCancel: upcoming && b.startsAt.getTime() - now >= CANCEL_CUTOFF_MIN * 60_000,
    })

    const upcomingRows = rows.filter((b) => b.status === "CONFIRMED" && b.endsAt.getTime() > now)
    const upcoming = upcomingRows.map((b) => toView(b, true))
    const past = rows
        .filter((b) => !upcomingRows.includes(b))
        .reverse() // newest first
        .map((b) => toView(b, false))

    return { total: rows.length, upcoming, past }
}