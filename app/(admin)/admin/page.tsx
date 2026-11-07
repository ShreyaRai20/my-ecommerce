// Save as: app/(admin)/admin/page.tsx
import type { Metadata } from "next"
import Link from "next/link"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"
import {
    bestSellers,
    dashboardStats as s,
    recentOrders,
    revenueSeries,
    type OrderStatus,
} from "@/lib/admin-data"

export const metadata: Metadata = { title: "Dashboard" }

const chip = {
    good: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    warn: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    bad: "bg-red-500/15 text-red-700 dark:text-red-400",
}

const statusStyle: Record<OrderStatus, string> = {
    Shipped: "bg-primary/15 text-primary",
    Paid: "bg-muted text-muted-foreground",
    Pending: chip.warn,
}

export default function DashboardPage() {
    const maxRevenue = Math.max(...revenueSeries.map((d) => d.value))
    const maxSold = Math.max(...bestSellers.map((b) => b.sold))

    const stats = [
        { label: "Total revenue", value: formatPrice(s.revenue), note: `+${s.revenueChangePct}% vs last week`, tone: chip.good },
        { label: "Orders", value: String(s.orders), note: `${s.toShip} to ship`, tone: chip.warn },
        { label: "Products", value: String(s.products), note: `${s.lowStock} low stock`, tone: chip.bad },
        { label: "Customers", value: String(s.customers), note: `+${s.newCustomersThisWeek} this week`, tone: chip.good },
    ]

    return (
        <div className="flex flex-col gap-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-heading text-4xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground">Track sales, orders and stock at a glance</p>
                </div>
                <Button size="lg" nativeButton={false} render={<Link href="/admin/products/new" />}>
                    <Plus /> Add product
                </Button>
            </div>

            {/* Stat cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((st) => (
                    <Card key={st.label} className="gap-3 p-6">
                        <p className="text-sm font-medium text-muted-foreground">{st.label}</p>
                        <p className="font-heading text-4xl font-bold">{st.value}</p>
                        <span className={cn("w-fit rounded-full px-3 py-1 text-xs font-semibold", st.tone)}>
                            {st.note}
                        </span>
                    </Card>
                ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
                {/* Revenue chart */}
                <Card className="gap-6 p-6">
                    <div>
                        <h2 className="font-heading text-2xl font-bold">Revenue</h2>
                        <p className="text-sm text-muted-foreground">Last {revenueSeries.length} days</p>
                    </div>

                    <div
                        role="img"
                        aria-label={`Daily revenue for the last ${revenueSeries.length} days, from ${formatPrice(
                            revenueSeries[0].value,
                        )} on ${revenueSeries[0].label} to ${formatPrice(
                            revenueSeries[revenueSeries.length - 1].value,
                        )} on ${revenueSeries[revenueSeries.length - 1].label}`}
                    >
                        <div className="flex h-56 items-end gap-2 sm:gap-3">
                            {revenueSeries.map((d, i) => (
                                <div
                                    key={d.label}
                                    title={`${d.label}: ${formatPrice(d.value)}`}
                                    style={{ height: `${(d.value / maxRevenue) * 100}%` }}
                                    className={cn(
                                        "flex-1 rounded-lg",
                                        i === revenueSeries.length - 1 ? "bg-primary" : "bg-primary/30",
                                    )}
                                />
                            ))}
                        </div>
                        <div className="mt-3 flex justify-between text-xs text-muted-foreground">
                            <span>{revenueSeries[0].label}</span>
                            <span>{revenueSeries[revenueSeries.length - 1].label}</span>
                        </div>
                    </div>
                </Card>

                {/* Best sellers */}
                <Card className="gap-5 p-6">
                    <h2 className="font-heading text-2xl font-bold">Best sellers</h2>
                    <ul className="flex flex-col gap-5">
                        {bestSellers.map((b) => (
                            <li key={b.name}>
                                <div className="mb-2 flex items-center justify-between gap-3 text-sm font-medium">
                                    <span className="truncate">{b.name}</span>
                                    <span>{b.sold}</span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-muted">
                                    <div
                                        className="h-full rounded-full bg-primary"
                                        style={{ width: `${(b.sold / maxSold) * 100}%` }}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                </Card>
            </div>

            {/* Recent orders */}
            <section aria-labelledby="recent-orders">
                <div className="mb-4 flex items-center justify-between">
                    <h2 id="recent-orders" className="font-heading text-2xl font-bold">
                        Recent orders
                    </h2>
                    <Link href="/admin/orders" className="text-sm font-medium text-primary hover:underline">
                        View all
                    </Link>
                </div>

                <div className="overflow-x-auto rounded-xl border bg-card">
                    <table className="w-full min-w-[560px] text-left text-sm">
                        <thead>
                            <tr className="border-b text-muted-foreground">
                                <th scope="col" className="px-5 py-4 font-medium">Order</th>
                                <th scope="col" className="px-5 py-4 font-medium">Customer</th>
                                <th scope="col" className="px-5 py-4 font-medium">Status</th>
                                <th scope="col" className="px-5 py-4 text-right font-medium">Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentOrders.map((o) => (
                                <tr key={o.id} className="border-b last:border-0">
                                    <td className="px-5 py-5 font-medium">{o.id}</td>
                                    <td className="px-5 py-5">
                                        <p className="font-semibold">{o.customer}</p>
                                        <p className="text-muted-foreground">{o.email}</p>
                                    </td>
                                    <td className="px-5 py-5">
                                        <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", statusStyle[o.status])}>
                                            {o.status}
                                        </span>
                                    </td>
                                    <td className="px-5 py-5 text-right font-semibold">{formatPrice(o.total)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    )
}