import { prisma } from "@/lib/prisma"
import type { Prisma } from "@/lib/generated/prisma/client"

const MIN = 60_000
export const IST_OFFSET_MIN = 330 // India has no daylight saving, so a fixed offset is safe
export const SLOT_STEP_MIN = 30 // start times: 2:00, 2:30, 3:00 ...
export const LEAD_TIME_MIN = 120 // can't book sooner than 2 hours from now
export const HORIZON_DAYS = 60 // how far ahead customers can book

export type Slot = { startsAt: string; label: string } // startsAt is an ISO string in UTC
export type SlotMode = "IN_PERSON" | "ONLINE"
type Range = { startsAt: Date; endsAt: Date }
type Window = Range & { mode: "IN_PERSON" | "ONLINE" | "BOTH" }

// "2026-11-24" for the IST calendar day that this moment falls on
export function dateKeyIST(d: Date) {
  return new Date(d.getTime() + IST_OFFSET_MIN * MIN).toISOString().slice(0, 10)
}

export function formatTimeIST(d: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  })
    .format(d)
    .toLowerCase()
}

// Joins windows that overlap or touch (10-1 and 1-4 become 10-4).
function mergeRanges(ranges: Range[]): Range[] {
  const sorted = [...ranges].sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())
  const out: Range[] = []
  for (const r of sorted) {
    const last = out[out.length - 1]
    if (last && r.startsAt.getTime() <= last.endsAt.getTime()) {
      if (r.endsAt.getTime() > last.endsAt.getTime()) last.endsAt = r.endsAt
    } else {
      out.push({ startsAt: r.startsAt, endsAt: r.endsAt })
    }
  }
  return out
}

// Open start times for a session of this length and format, grouped by IST day.
export function computeSlots(
  durationMinutes: number,
  windows: Window[],
  bookings: Range[],
  mode: SlotMode,
  now: Date = new Date(),
): Record<string, Slot[]> {
  const step = SLOT_STEP_MIN * MIN
  const duration = durationMinutes * MIN
  const offset = IST_OFFSET_MIN * MIN
  const earliest = now.getTime() + LEAD_TIME_MIN * MIN

  // Only blocks that match the chosen format.
  const usable = windows.filter((w) => w.mode === "BOTH" || w.mode === mode)

  const result: Record<string, Slot[]> = {}
  for (const w of mergeRanges(usable)) {
    // first grid time (on the IST clock) at or after the window start
    let t = Math.ceil((w.startsAt.getTime() + offset) / step) * step - offset
    for (; t + duration <= w.endsAt.getTime(); t += step) {
      if (t < earliest) continue
      const end = t + duration
      const clash = bookings.some((b) => b.startsAt.getTime() < end && b.endsAt.getTime() > t)
      if (clash) continue
      const d = new Date(t)
      ;(result[dateKeyIST(d)] ??= []).push({ startsAt: d.toISOString(), label: formatTimeIST(d) })
    }
  }
  return result
}

// Loads what the slot calculation needs. Pass a transaction client when checking inside one.
export async function loadAvailability(
  db: Prisma.TransactionClient = prisma,
  from: Date = new Date(),
  horizonDays: number = HORIZON_DAYS,
) {
  const to = new Date(from.getTime() + horizonDays * 24 * 60 * MIN)
  const windows = await db.availabilityWindow.findMany({
    where: { endsAt: { gt: from }, startsAt: { lt: to } },
    select: { startsAt: true, endsAt: true, mode: true },
  })
  const bookings = await db.booking.findMany({
    where: { status: "CONFIRMED", endsAt: { gt: from }, startsAt: { lt: to } },
    select: { startsAt: true, endsAt: true },
  })
  return { windows, bookings }
}

export { CANCEL_CUTOFF_MIN } from "@/lib/constants/bookings"