
import { connection } from "next/server"
import { prisma } from "@/lib/prisma"
import type { Prisma } from "@/lib/generated/prisma/client"

export type WorkshopView = {
  id: string
  slug: string
  title: string
  shortDescription: string
  description: string
  coverUrl: string | null
  mode: "ONLINE" | "IN_PERSON"
  location: string
  seats: number
  seatsTaken: number
  seatsLeft: number
  price: number // paise
  datesNote: string
  dates: { id: string; startsAt: Date; endsAt: Date }[]
  details: { id: string; label: string; value: string }[]
  // open = can register, full = no seats left, started = first day has passed
  state: "open" | "full" | "started"
}

const include = {
  days: { orderBy: { startsAt: "asc" } },
  _count: {
    select: {
      registrations: {
        where: { status: "CONFIRMED" },
      },
    },
  },
} satisfies Prisma.WorkshopInclude

type Row = Prisma.WorkshopGetPayload<{ include: typeof include }>

// Details are saved as JSON.
// Supports both old [{ label, value }] and new [{ id, label, value }] formats.
function parseDetails(json: unknown): WorkshopView["details"] {
  if (!Array.isArray(json)) return []

  return json.reduce<WorkshopView["details"]>((result, d, index) => {
    if (
      typeof d?.label !== "string" ||
      typeof d?.value !== "string" ||
      d.label === ""
    ) {
      return result
    }

    result.push({
      // Preserve existing IDs; generate stable fallback IDs for older records.
      id:
        typeof d.id === "string" && d.id.trim() !== ""
          ? d.id
          : `detail-${index}`,
      label: d.label,
      value: d.value,
    })

    return result
  }, [])
}

function toView(w: Row, now: Date): WorkshopView {
  const seatsTaken = w._count.registrations
  const seatsLeft = Math.max(0, w.seats - seatsTaken)

  const dates = w.datesAnnounced ? w.days : []
  const started = dates.length > 0 && dates[0].startsAt <= now

  return {
    id: w.id,
    slug: w.slug,
    title: w.title,
    shortDescription: w.shortDescription,
    description: w.description,
    coverUrl: w.coverUrl,
    mode: w.format,
    location: w.venue,
    seats: w.seats,
    seatsTaken,
    seatsLeft,
    price: w.fee,
    datesNote: w.datesNote,
    dates,
    details: parseDetails(w.details),
    state: started
      ? "started"
      : seatsLeft === 0
        ? "full"
        : "open",
  }
}

// Published workshops that have not finished yet
// (or whose dates are not announced).
export async function getUpcomingWorkshops(): Promise<WorkshopView[]> {
  await connection()

  const now = new Date()

  const rows = await prisma.workshop.findMany({
    where: {
      status: "PUBLISHED",
      OR: [
        { datesAnnounced: false },
        { days: { none: {} } },
        { days: { some: { endsAt: { gte: now } } } },
      ],
    },
    include,
  })

  // Soonest first. Workshops without fixed dates go last.
  return rows
    .map((w) => toView(w, now))
    .sort(
      (a, b) =>
        (a.dates[0]?.startsAt.getTime() ?? Infinity) -
        (b.dates[0]?.startsAt.getTime() ?? Infinity),
    )
}

export async function getWorkshopBySlug(
  slug: string,
): Promise<WorkshopView | null> {
  await connection()

  const w = await prisma.workshop.findFirst({
    where: {
      slug,
      status: "PUBLISHED",
    },
    include,
  })

  return w ? toView(w, new Date()) : null
}
