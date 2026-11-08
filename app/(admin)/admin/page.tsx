// app/(admin)/admin/page.tsx
import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { redirect } from "next/navigation"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { StatusBadge } from "@/components/admin/orders/status-badge"
import { getIsAdmin } from "@/lib/auth"
import { getDashboard } from "@/lib/dashboard"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

export const metadata: Metadata = { title: "Dashboard" }

const chip = {
    good: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    warn: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    bad: "bg-red-500/15 text-red-700 dark:text-red-400",
}

export default function DashboardPage() {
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

            <Suspense fallback={<DashboardSkeleton />}>
                <DashboardContent />
            </Suspense>
        </div>
    )
}

async function DashboardContent() {
    if (!(await getIsAdmin())) redirect("/")

    const d = await getDashboard()
    const maxRevenue = Math.max(1, ...d.series.map((p) => p.value))
    const maxSold = Math.max(1, ...d.bestSellers.map((b) => b.sold))
    const first = d.series[0]
    const last = d.series[d.series.length - 1]

    const revenueNote =
        d.changePct !== null
            ? { text: `${d.changePct >= 0 ? "+" : ""}${d.changePct}% vs last week`, tone: d.changePct >= 0 ? chip.good : chip.bad }
            : d.thisWeek > 0
                ? { text: "First sales this week", tone: chip.good }
                : { text: "No sales this week", tone: chip.warn }

    const stats = [
        { label: "Total revenue", value: formatPrice(d.revenue), note: revenueNote.text, tone: revenueNote.tone },
        { label: "Orders", value: String(d.orders), note: `${d.toShip} to ship`, tone: d.toShip > 0 ? chip.warn : chip.good },
        { label: "Products", value: String(d.products), note: `${d.lowStock} low stock`, tone: d.lowStock > 0 ? chip.bad : chip.good },
        { label: "Customers", value: String(d.customers), note: `+${d.newCustomers} this week`, tone: chip.good },
    ]

    return (
        <>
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
                        <p className="text-sm text-muted-foreground">Last {d.series.length} days</p>
                    </div>

                    <div
                        role="img"
                        aria-label={`Daily revenue for the last ${d.series.length} days, from ${formatPrice(first.value)} on ${first.label} to ${formatPrice(last.value)} on ${last.label}`}
                    >
                        <div className="flex h-56 items-end gap-2 sm:gap-3">
                            {d.series.map((p, i) => (
                                <div
                                    key={`${p.label}-${i}`}
                                    title={`${p.label}: ${formatPrice(p.value)}`}
                                    style={{ height: `${Math.max(2, (p.value / maxRevenue) * 100)}%` }}
                                    className={cn(
                                        "flex-1 rounded-lg",
                                        i === d.series.length - 1 ? "bg-primary" : "bg-primary/30",
                                    )}
                                />
                            ))}
                        </div>
                        <div className="mt-3 flex justify-between text-xs text-muted-foreground">
                            <span>{first.label}</span>
                            <span>{last.label}</span>
                        </div>
                    </div>
                </Card>

                {/* Best sellers */}
                <Card className="gap-5 p-6">
                    <h2 className="font-heading text-2xl font-bold">Best sellers</h2>
                    {d.bestSellers.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            Your best-selling products will show up here once orders come in.
                        </p>
                    ) : (
                        <ul className="flex flex-col gap-5">
                            {d.bestSellers.map((b) => (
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
                    )}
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

                <div className="relative overflow-x-auto rounded-xl border bg-card">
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
                            {d.recentOrders.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="h-28 text-center text-muted-foreground">
                                        No orders yet.
                                    </td>
                                </tr>
                            ) : (
                                d.recentOrders.map((o) => (
                                    <tr
                                        key={o.id}
                                        className="group relative cursor-pointer border-b transition-colors last:border-0 hover:bg-accent/50 focus-within:bg-accent/50"
                                    >
                                        <td className="px-5 py-5 font-medium">
                                            <Link
                                                href={`/admin/orders/${o.id}`}
                                                aria-label={`Open order #${o.number}`}
                                                className="underline-offset-4 after:absolute after:inset-0 group-hover:text-primary group-hover:underline focus-visible:outline-none"
                                            >
                                                #{o.number}
                                            </Link>
                                        </td>
                                        <td className="px-5 py-5">
                                            <p className="font-semibold">{o.name}</p>
                                            <p className="text-muted-foreground">{o.email || o.phone}</p>
                                        </td>
                                        <td className="px-5 py-5"><StatusBadge status={o.status} /></td>
                                        <td className="px-5 py-5 text-right font-semibold">{formatPrice(o.total / 100)}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    )
}

function DashboardSkeleton() {
    return (
        <div className="flex flex-col gap-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-36 animate-pulse rounded-xl bg-muted" />
                ))}
            </div>
            <div className="grid gap-4 lg:grid-cols-[1.7fr_1fr]">
                <div className="h-80 animate-pulse rounded-xl bg-muted" />
                <div className="h-80 animate-pulse rounded-xl bg-muted" />
            </div>
            <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
    )
}