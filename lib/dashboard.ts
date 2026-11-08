// lib/dashboard.ts
// Dashboard numbers. Order amounts are in paise, so everything is divided by 100 here
// and the page can pass values straight to formatPrice().
import { prisma } from "@/lib/prisma"
import { connection } from "next/server"

const TZ = "Asia/Kolkata"
const DAY = 24 * 60 * 60 * 1000
const LOW_STOCK_AT = 5 // same "Low" rule as the products table
const SERIES_DAYS = 12

const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ }) // YYYY-MM-DD
const dayLabel = (d: Date) =>
  d.toLocaleDateString("en-IN", { timeZone: TZ, day: "numeric", month: "short" })

export async function getDashboard() {
  await connection() 
  const now = Date.now()
  const weekAgo = new Date(now - 7 * DAY)
  const twoWeeksAgo = new Date(now - 14 * DAY)
  const seriesStart = new Date(now - (SERIES_DAYS + 1) * DAY)
  const since = seriesStart < twoWeeksAgo ? seriesStart : twoWeeksAgo
  const notCancelled = { status: { not: "CANCELLED" as const } }

  const [revenueAgg, orderCount, toShip, products, recentSales, customerFirstOrders, sellerRows, recentOrders] =
    await Promise.all([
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
    ])

  // Low stock: a product with variants counts its variants' stock together
  const lowStock = products.filter((p) => {
    const stock = p.variants.length > 0 ? p.variants.reduce((n, v) => n + v.stock, 0) : p.stock
    return stock <= LOW_STOCK_AT
  }).length

  // Revenue per day (India time) for the chart
  const byDay = new Map<string, number>()
  for (const o of recentSales) {
    const k = dayKey(o.createdAt)
    byDay.set(k, (byDay.get(k) ?? 0) + o.total)
  }
  const series = Array.from({ length: SERIES_DAYS }, (_, i) => {
    const d = new Date(now - (SERIES_DAYS - 1 - i) * DAY)
    return { label: dayLabel(d), value: (byDay.get(dayKey(d)) ?? 0) / 100 }
  })

  // This week vs the week before
  let thisWeek = 0
  let lastWeek = 0
  for (const o of recentSales) {
    if (o.createdAt >= weekAgo) thisWeek += o.total
    else if (o.createdAt >= twoWeeksAgo) lastWeek += o.total
  }
  const changePct = lastWeek > 0 ? Math.round(((thisWeek - lastWeek) / lastWeek) * 100) : null

  return {
    revenue: (revenueAgg._sum.total ?? 0) / 100,
    thisWeek: thisWeek / 100,
    changePct,
    orders: orderCount,
    toShip,
    products: products.length,
    lowStock,
    // "Customers" are people who have placed an order
    customers: customerFirstOrders.length,
    newCustomers: customerFirstOrders.filter((c) => c._min.createdAt && c._min.createdAt >= weekAgo).length,
    series,
    bestSellers: sellerRows.map((r) => ({ name: r.name, sold: r._sum.quantity ?? 0 })),
    recentOrders,
  }
}