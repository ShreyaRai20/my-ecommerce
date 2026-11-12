import { prisma } from "@/lib/prisma"
import type { WorkshopInput } from "@/lib/zod/workshop"

const IST_OFFSET_MIN = 330
const TZ = "Asia/Kolkata"

export type WorkshopListItem = {
  id: string
  title: string
  duration: string
  dates: string
  time: string
  format: "Online" | "In person"
  booked: number
  capacity: number
  fee: number // paise
  status: "Published" | "Draft"
  category: "upcoming" | "past" | "draft"
}

const dayFmt = new Intl.DateTimeFormat("en-IN", { day: "numeric", timeZone: TZ })
const monthFmt = new Intl.DateTimeFormat("en-IN", { month: "short", timeZone: TZ })
const yearFmt = new Intl.DateTimeFormat("en-IN", { year: "numeric", timeZone: TZ })
export const timeFmt = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: TZ,
})
const regDateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: TZ,
})

// "14, 15, 16 and 23 Mar 2027"
export function formatDays(dates: Date[]) {
  const groups: { month: string; nums: number[] }[] = []
  for (const d of dates) {
    const month = monthFmt.format(d)
    const last = groups[groups.length - 1]
    if (last && last.month === month) last.nums.push(Number(dayFmt.format(d)))
    else groups.push({ month, nums: [Number(dayFmt.format(d))] })
  }
  const text = groups
    .map((g) => {
      const n = g.nums
      const list = n.length > 1 ? `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}` : `${n[0]}`
      return `${list} ${g.month}`
    })
    .join(", ")
  return `${text} ${yearFmt.format(dates[dates.length - 1])}`
}

export async function getAdminWorkshops(): Promise<WorkshopListItem[]> {
  const rows = await prisma.workshop.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      days: { orderBy: { startsAt: "asc" } },
      _count: { select: { registrations: { where: { status: "CONFIRMED" } } } },
    },
  })
  const now = Date.now()

  return rows.map((w) => {
    const announced = w.datesAnnounced && w.days.length > 0
    const lastEnd = announced ? w.days[w.days.length - 1].endsAt.getTime() : null

    const category: WorkshopListItem["category"] =
      w.status === "DRAFT" ? "draft" : lastEnd !== null && lastEnd < now ? "past" : "upcoming"

    return {
      id: w.id,
      title: w.title,
      duration: announced
        ? `${w.days.length} day${w.days.length > 1 ? "s" : ""}`
        : "Dates to be announced",
      dates: announced ? formatDays(w.days.map((d) => d.startsAt)) : w.datesNote || "Not set",
      time: announced
        ? `${timeFmt.format(w.days[0].startsAt)} to ${timeFmt.format(w.days[0].endsAt)}`
        : "Dates to be announced",
      format: w.format === "ONLINE" ? "Online" : "In person",
      booked: w._count.registrations,
      capacity: w.seats,
      fee: w.fee,
      status: w.status === "PUBLISHED" ? "Published" : "Draft",
      category,
    }
  })
}

// Admin typed IST, DB holds UTC, so convert back for the form.
function istParts(d: Date) {
  const iso = new Date(d.getTime() + IST_OFFSET_MIN * 60_000).toISOString()
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) }
}

export async function getWorkshopForEdit(
  id: string,
): Promise<{ id: string; values: WorkshopInput } | null> {
  const w = await prisma.workshop.findUnique({
    where: { id },
    include: { days: { orderBy: { startsAt: "asc" } } },
  })
  if (!w) return null

  const days = w.days.map((d) => ({
    date: istParts(d.startsAt).date,
    start: istParts(d.startsAt).time,
    end: istParts(d.endsAt).time,
  }))

  const details = Array.isArray(w.details)
    ? (w.details as { label?: string; value?: string }[]).map((d) => ({
        label: d.label ?? "",
        value: d.value ?? "",
      }))
    : []

  return {
    id: w.id,
    values: {
      title: w.title,
      slug: w.slug,
      shortDescription: w.shortDescription,
      description: w.description,
      status: w.status,
      coverUrl: w.coverUrl,
      coverKey: w.coverKey,
      datesAnnounced: w.datesAnnounced,
      // keep one blank row so "Open to be announced" → "I have dates" has something to fill
      days: days.length > 0 ? days : [{ date: "", start: "10:00", end: "18:00" }],
      datesNote: w.datesNote,
      format: w.format,
      venue: w.venue,
      seats: w.seats,
      fee: w.fee / 100,
      details,
    },
  }
}

// --------------------------------------------------
// Registrations (admin)
// --------------------------------------------------

export type RegistrationRow = {
  id: string
  name: string
  email: string
  phone: string
  message: string
  status: "CONFIRMED" | "CANCELLED"
  cancelledBy: "CUSTOMER" | "ADMIN" | null
  registeredOn: string
}

export type WorkshopRegistrationsView = {
  workshop: { id: string; title: string; seats: number; dates: string }
  registered: number
  cancelled: number
  seatsLeft: number
  rows: RegistrationRow[]
}

export async function getWorkshopRegistrations(
  id: string,
): Promise<WorkshopRegistrationsView | null> {
  const w = await prisma.workshop.findUnique({
    where: { id },
    include: {
      days: { orderBy: { startsAt: "asc" }, select: { startsAt: true } },
      registrations: { orderBy: { createdAt: "desc" } },
    },
  })
  if (!w) return null

  const registered = w.registrations.filter((r) => r.status === "CONFIRMED").length
  const cancelled = w.registrations.length - registered
  const announced = w.datesAnnounced && w.days.length > 0

  return {
    workshop: {
      id: w.id,
      title: w.title,
      seats: w.seats,
      dates: announced
        ? formatDays(w.days.map((d) => d.startsAt))
        : w.datesNote || "Dates to be announced",
    },
    registered,
    cancelled,
    seatsLeft: Math.max(w.seats - registered, 0),
    rows: w.registrations.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      phone: r.phone,
      message: r.message,
      status: r.status,
      cancelledBy: r.cancelledBy,
      registeredOn: regDateFmt.format(r.createdAt),
    })),
  }
}