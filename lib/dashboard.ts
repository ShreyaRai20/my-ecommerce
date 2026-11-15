// lib/dashboard.ts
// Dashboard numbers across products, sessions and workshops.
// Money is stored in paise, so everything leaves this file in rupees and the page
// can pass values straight to formatPrice().
import { prisma } from "@/lib/prisma"
import { connection } from "next/server"
import { formatDays } from "@/lib/workshops"

const TZ = "Asia/Kolkata"
const DAY = 24 * 60 * 60 * 1000
const LOW_STOCK_AT = 5 // same "Low" rule as the products table
const SERIES_DAYS = 12

const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ }) // YYYY-MM-DD
const dayLabel = (d: Date) =>
  d.toLocaleDateString("en-IN", { timeZone: TZ, day: "numeric", month: "short" })
const slotFmt = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: TZ,
})

export type Stream = "products" | "sessions" | "workshops"

const pct = (cur: number, prev: number) =>
  prev > 0 ? Math.round(((cur - prev) / prev) * 100) : null

export async function getDashboard() {
  await connection()
  const now = Date.now()
  const nowDate = new Date(now)
  const weekAgo = new Date(now - 7 * DAY)
  const twoWeeksAgo = new Date(now - 14 * DAY)
  const seriesStart = new Date(now - (SERIES_DAYS + 1) * DAY)
  const since = seriesStart < twoWeeksAgo ? seriesStart : twoWeeksAgo
  const notCancelled = { status: { not: "CANCELLED" as const } }

  const [
    revenueAgg,
    orderCount,
    toShip,
    products,
    recentSales,
    customerFirstOrders,
    sellerRows,
    recentOrders,
    // sessions
    bookingsAll,
    services,
    bookingFirsts,
    nextBookings,
    upcomingBookingCount,
    // workshops
    regsAll,
    regFirsts,
    publishedWorkshops,
  ] = await Promise.all([
    prisma.order.aggregate({ where: notCancelled, _sum: { total: true } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: { in: ["PENDING", "CONFIRMED"] } } }),
    prisma.product.findMany({ select: { stock: true, variants: { select: { stock: true } } } }),
    prisma.order.findMany({
      where: { ...notCancelled, createdAt: { gte: since } },
      select: { total: true, createdAt: true },
    }),
    prisma.order.groupBy({ by: ["clerkUserId"], _min: { createdAt: true } }),
    prisma.orderItem.groupBy({
      by: ["productId", "name"],
      where: { order: notCancelled },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 4,
    }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),

    prisma.booking.findMany({
      where: { status: "CONFIRMED" },
      select: { serviceId: true, startsAt: true, endsAt: true, createdAt: true },
    }),
    prisma.service.findMany({
      select: { id: true, options: { select: { durationMinutes: true, price: true } } },
    }),
    prisma.booking.groupBy({ by: ["clerkUserId"], _min: { createdAt: true } }),
    prisma.booking.findMany({
      where: { status: "CONFIRMED", startsAt: { gte: nowDate } },
      orderBy: { startsAt: "asc" },
      take: 5,
      select: { id: true, serviceTitle: true, startsAt: true, mode: true, customerName: true },
    }),
    prisma.booking.count({ where: { status: "CONFIRMED", startsAt: { gte: nowDate } } }),

    prisma.workshopRegistration.findMany({
      where: { status: "CONFIRMED" },
      select: { createdAt: true, workshop: { select: { fee: true } } },
    }),
    prisma.workshopRegistration.groupBy({ by: ["clerkUserId"], _min: { createdAt: true } }),
    prisma.workshop.findMany({
      where: { status: "PUBLISHED" },
      include: {
        days: { orderBy: { startsAt: "asc" } },
        _count: { select: { registrations: { where: { status: "CONFIRMED" } } } },
      },
    }),
  ])

  // Low stock: a product with variants counts its variants' stock together
  const lowStock = products.filter((p) => {
    const stock = p.variants.length > 0 ? p.variants.reduce((n, v) => n + v.stock, 0) : p.stock
    return stock <= LOW_STOCK_AT
  }).length

  // ---------- Revenue by source: chart days + this week vs last week ----------
  const dayIndex = new Map<string, number>()
  const series = Array.from({ length: SERIES_DAYS }, (_, i) => {
    const d = new Date(now - (SERIES_DAYS - 1 - i) * DAY)
    dayIndex.set(dayKey(d), i)
    return { label: dayLabel(d), products: 0, sessions: 0, workshops: 0 }
  })

  const week = {
    products: { cur: 0, prev: 0 },
    sessions: { cur: 0, prev: 0 },
    workshops: { cur: 0, prev: 0 },
  }
  const all = { products: revenueAgg._sum.total ?? 0, sessions: 0, workshops: 0 }

  function tally(stream: Stream, at: Date, paise: number) {
    if (at >= weekAgo) week[stream].cur += paise
    else if (at >= twoWeeksAgo) week[stream].prev += paise
    const i = dayIndex.get(dayKey(at))
    if (i !== undefined) series[i][stream] += paise
  }

  for (const o of recentSales) tally("products", o.createdAt, o.total)

  // Sessions are priced from the service option with the same duration
  const optionsByService = new Map(services.map((s) => [s.id, s.options]))
  for (const b of bookingsAll) {
    const mins = Math.round((b.endsAt.getTime() - b.startsAt.getTime()) / 60_000)
    const price =
      optionsByService.get(b.serviceId)?.find((o) => o.durationMinutes === mins)?.price ?? 0
    all.sessions += price
    tally("sessions", b.createdAt, price)
  }

  // Workshops: fee per confirmed registration
  for (const r of regsAll) {
    all.workshops += r.workshop.fee
    tally("workshops", r.createdAt, r.workshop.fee)
  }

  const streamMeta: { key: Stream; label: string }[] = [
    { key: "products", label: "Products" },
    { key: "sessions", label: "Sessions" },
    { key: "workshops", label: "Workshops" },
  ]
  const streams = streamMeta.map(({ key, label }) => ({
    key,
    label,
    total: all[key] / 100,
    thisWeek: week[key].cur / 100,
    changePct: pct(week[key].cur, week[key].prev),
  }))

  const thisWeekPaise = week.products.cur + week.sessions.cur + week.workshops.cur
  const lastWeekPaise = week.products.prev + week.sessions.prev + week.workshops.prev
  const revenuePaise = all.products + all.sessions + all.workshops

  // ---------- Customers: anyone who ordered, booked or registered ----------
  const firstSeen = new Map<string, Date>()
  const mergeFirst = (rows: { clerkUserId: string; _min: { createdAt: Date | null } }[]) => {
    for (const r of rows) {
      const t = r._min.createdAt
      if (!t) continue
      const old = firstSeen.get(r.clerkUserId)
      if (!old || t < old) firstSeen.set(r.clerkUserId, t)
    }
  }
  mergeFirst(customerFirstOrders)
  mergeFirst(bookingFirsts)
  mergeFirst(regFirsts)
  const newCustomers = [...firstSeen.values()].filter((t) => t >= weekAgo).length

  // ---------- Workshops: upcoming list + seats ----------
  const upcomingWorkshops = publishedWorkshops
    .map((w) => {
      const announced = w.datesAnnounced && w.days.length > 0
      return {
        w,
        announced,
        first: announced ? w.days[0].startsAt.getTime() : null,
        last: announced ? w.days[w.days.length - 1].endsAt.getTime() : null,
      }
    })
    .filter((x) => x.last === null || x.last >= now)
    .sort((a, b) => (a.first ?? Infinity) - (b.first ?? Infinity))

  const seatsLeft = upcomingWorkshops.reduce(
    (n, x) => n + Math.max(x.w.seats - x.w._count.registrations, 0),
    0,
  )

  return {
    // totals across all three sources
    revenue: revenuePaise / 100,
    thisWeek: thisWeekPaise / 100,
    changePct: pct(thisWeekPaise, lastWeekPaise),
    streams,
    series: series.map((p) => ({
      label: p.label,
      products: p.products / 100,
      sessions: p.sessions / 100,
      workshops: p.workshops / 100,
      total: (p.products + p.sessions + p.workshops) / 100,
    })),

    // products (same as before)
    orders: orderCount,
    toShip,
    products: products.length,
    lowStock,
    bestSellers: sellerRows.map((r) => ({ name: r.name, sold: r._sum.quantity ?? 0 })),
    recentOrders,

    // customers across everything
    customers: firstSeen.size,
    newCustomers,

    sessions: {
      bookings: bookingsAll.length,
      upcoming: upcomingBookingCount,
      next: nextBookings.map((b) => ({
        id: b.id,
        title: b.serviceTitle,
        customer: b.customerName,
        mode: b.mode === "ONLINE" ? "Online" : "In person",
        when: slotFmt.format(b.startsAt),
      })),
    },

    workshops: {
      registrations: regsAll.length,
      upcomingCount: upcomingWorkshops.length,
      seatsLeft,
      datesNotSet: upcomingWorkshops.filter((x) => !x.announced).length,
      upcoming: upcomingWorkshops.slice(0, 4).map((x) => ({
        id: x.w.id,
        title: x.w.title,
        dates: x.announced
          ? formatDays(x.w.days.map((d) => d.startsAt))
          : x.w.datesNote || "Dates to be announced",
        filled: x.w._count.registrations,
        seats: x.w.seats,
      })),
    },
  }
}