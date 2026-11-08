// lib/admin-bookings.ts
// Admin-side reads and the admin cancel. Times are stored in UTC and shown in IST by the page.
import { connection } from "next/server"
import { prisma } from "@/lib/prisma"

export type BookingView = "upcoming" | "past" | "cancelled"

export const BOOKING_VIEWS: BookingView[] = ["upcoming", "past", "cancelled"]

export function parseView(value?: string): BookingView {
  return BOOKING_VIEWS.find((v) => v === value) ?? "upcoming"
}

export async function getAdminBookings(view: BookingView) {
  await connection() // depends on the current time, so wait for a real request
  const now = new Date()

  if (view === "upcoming") {
    // Includes a session that is happening right now (it hasn't ended yet).
    return prisma.booking.findMany({
      where: { status: "CONFIRMED", endsAt: { gt: now } },
      orderBy: { startsAt: "asc" },
      take: 200,
    })
  }
  if (view === "past") {
    return prisma.booking.findMany({
      where: { status: "CONFIRMED", endsAt: { lte: now } },
      orderBy: { startsAt: "desc" },
      take: 100,
    })
  }
  return prisma.booking.findMany({
    where: { status: "CANCELLED" },
    orderBy: { startsAt: "desc" },
    take: 100,
  })
}

export async function getBookingCounts(): Promise<Record<BookingView, number>> {
  await connection()
  const now = new Date()
  const [upcoming, past, cancelled] = await Promise.all([
    prisma.booking.count({ where: { status: "CONFIRMED", endsAt: { gt: now } } }),
    prisma.booking.count({ where: { status: "CONFIRMED", endsAt: { lte: now } } }),
    prisma.booking.count({ where: { status: "CANCELLED" } }),
  ])
  return { upcoming, past, cancelled }
}

// Cancelling frees the time automatically: open times are always "windows minus CONFIRMED bookings".
export async function cancelBookingAsAdmin(id: string) {
  const booking = await prisma.booking.findUnique({ where: { id } })
  if (!booking) return { ok: false as const, error: "Booking not found." }
  if (booking.status === "CANCELLED") return { ok: true as const } // already cancelled
  if (booking.endsAt <= new Date()) {
    return { ok: false as const, error: "This session has already happened, so it can't be cancelled." }
  }

  // updateMany with the status check means two cancels at once can't both win.
  await prisma.booking.updateMany({
    where: { id, status: "CONFIRMED" },
    data: { status: "CANCELLED", cancelledBy: "ADMIN", cancelledAt: new Date() },
  })
  return { ok: true as const }
}