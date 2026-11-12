import { prisma } from "@/lib/prisma"
import { formatDays, timeFmt } from "@/lib/workshops"

const regDateFmt = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
})

export type MyRegistration = {
  id: string
  slug: string
  title: string
  coverUrl: string | null
  dates: string
  time: string
  format: "Online" | "In person"
  venue: string // joining details or address, shown only while confirmed
  registeredOn: string
  status: "CONFIRMED" | "CANCELLED"
  category: "upcoming" | "past" | "cancelled"
  canCancel: boolean
}

export async function loadMyRegistrations(userId: string) {
  const rows = await prisma.workshopRegistration.findMany({
    where: { clerkUserId: userId },
    orderBy: { createdAt: "desc" },
    include: {
      workshop: { include: { days: { orderBy: { startsAt: "asc" } } } },
    },
  })
  const now = Date.now()

  const items = rows.map((r) => {
    const w = r.workshop
    const announced = w.datesAnnounced && w.days.length > 0
    const firstStart = announced ? w.days[0].startsAt.getTime() : null
    const lastEnd = announced ? w.days[w.days.length - 1].endsAt.getTime() : null

    const category: MyRegistration["category"] =
      r.status === "CANCELLED"
        ? "cancelled"
        : lastEnd !== null && lastEnd < now
          ? "past"
          : "upcoming"

    const item: MyRegistration = {
      id: r.id,
      slug: w.slug,
      title: w.title,
      coverUrl: w.coverUrl,
      dates: announced ? formatDays(w.days.map((d) => d.startsAt)) : w.datesNote || "Dates to be announced",
      time: announced
        ? `${timeFmt.format(w.days[0].startsAt)} to ${timeFmt.format(w.days[0].endsAt)}`
        : "Dates to be announced",
      format: w.format === "ONLINE" ? "Online" : "In person",
      venue: r.status === "CONFIRMED" ? w.venue : "",
      registeredOn: regDateFmt.format(r.createdAt),
      status: r.status,
      category,
      // can cancel until the first day starts (or any time while dates are not set)
      canCancel: r.status === "CONFIRMED" && (firstStart === null || firstStart > now),
    }
    return { item, firstStart }
  })

  const upcoming = items
    .filter((x) => x.item.category === "upcoming")
    .sort((a, b) => (a.firstStart ?? Infinity) - (b.firstStart ?? Infinity))
    .map((x) => x.item)
  const past = items.filter((x) => x.item.category === "past").map((x) => x.item)
  const cancelled = items.filter((x) => x.item.category === "cancelled").map((x) => x.item)

  return { total: items.length, upcoming, past, cancelled }
}