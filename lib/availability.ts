// lib/availability.ts
// Availability blocks. Entered and shown in India time (IST, no daylight saving), stored as UTC.
import { connection } from "next/server"
import { prisma } from "@/lib/prisma"
import type { AvailabilityValues } from "@/lib/zod/availability"

const TZ = "Asia/Kolkata"
const WEEK = 7 * 24 * 60 * 60 * 1000
const MAX_HOURS = 12

// "2026-11-12" + "16:00" in IST -> a real moment in time
export function istToDate(date: string, time: string) {
  return new Date(`${date}T${time}:00+05:30`)
}

export const dateKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ }) // YYYY-MM-DD

export const dateHeading = (d: Date) =>
  d.toLocaleDateString("en-IN", { timeZone: TZ, weekday: "long", day: "numeric", month: "short" })

export const timeLabel = (d: Date) =>
  d.toLocaleTimeString("en-IN", { timeZone: TZ, hour: "numeric", minute: "2-digit", hour12: true })

/* ---------- Admin read ---------- */

// Each window includes its `mode` (BOTH, ONLINE or IN_PERSON) because it returns the whole row.
export async function getUpcomingWindows() {
  await connection() // uses the current time, so wait for a real request
  const now = new Date()

  const windows = await prisma.availabilityWindow.findMany({
    where: { endsAt: { gt: now } },
    orderBy: { startsAt: "asc" },
    take: 200,
  })
  if (windows.length === 0) return []

  const bookings = await prisma.booking.findMany({
    where: {
      status: "CONFIRMED",
      endsAt: { gt: now },
      startsAt: { lt: windows[windows.length - 1].endsAt },
    },
    select: { startsAt: true, endsAt: true },
  })

  return windows.map((w) => ({
    ...w,
    booked: bookings.filter((b) => b.startsAt < w.endsAt && b.endsAt > w.startsAt).length,
  }))
}

/* ---------- Admin writes ---------- */

export async function createWindows(input: AvailabilityValues) {
  const start = istToDate(input.date, input.start)
  const end = istToDate(input.date, input.end)

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return { ok: false as const, error: "That date or time isn't valid." }
  }
  if (start <= new Date()) {
    return { ok: false as const, error: "Choose a start time in the future." }
  }
  if ((end.getTime() - start.getTime()) / 3_600_000 > MAX_HOURS) {
    return { ok: false as const, error: `A block can be at most ${MAX_HOURS} hours long.` }
  }

  let created = 0
  let skipped = 0

  for (let i = 0; i < input.repeatWeeks; i++) {
    const startsAt = new Date(start.getTime() + i * WEEK)
    const endsAt = new Date(end.getTime() + i * WEEK)

    const overlap = await prisma.availabilityWindow.findFirst({
      where: { startsAt: { lt: endsAt }, endsAt: { gt: startsAt } },
      select: { id: true },
    })
    if (overlap) {
      skipped++
      continue
    }
    // Every repeated week gets the same mode.
    await prisma.availabilityWindow.create({ data: { startsAt, endsAt, mode: input.mode } })
    created++
  }

  if (created === 0) {
    return { ok: false as const, error: "That time overlaps a block you've already added." }
  }
  return { ok: true as const, created, skipped }
}

export async function deleteWindow(id: string) {
  const w = await prisma.availabilityWindow.findUnique({ where: { id } })
  if (!w) return { ok: true as const } // already gone

  const booked = await prisma.booking.count({
    where: { status: "CONFIRMED", startsAt: { lt: w.endsAt }, endsAt: { gt: w.startsAt } },
  })
  if (booked > 0) {
    return {
      ok: false as const,
      error: "This block has confirmed bookings. Cancel them first, then delete it.",
    }
  }

  await prisma.availabilityWindow.delete({ where: { id } })
  return { ok: true as const }
}