import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { redirect } from "next/navigation"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { StatusBadge, STATUS_LABEL } from "@/components/admin/orders/status-badge"
import { getIsAdmin } from "@/lib/auth"
import { formatPrice } from "@/lib/format"
import { getOrders } from "@/lib/orders"
import { cn } from "@/lib/utils"
import type { OrderStatus } from "@/lib/generated/prisma/client"

export const metadata: Metadata = { title: "Orders" }

type SearchParams = Promise<{ status?: string; q?: string }>

const STATUSES = Object.keys(STATUS_LABEL) as OrderStatus[]

export default function AdminOrdersPage({ searchParams }: { searchParams: SearchParams }) {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="font-heading text-3xl font-bold sm:text-4xl">Orders</h1>
                <p className="text-muted-foreground">Manage and track customer orders</p>
            </div>

            <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
                <OrdersContent searchParams={searchParams} />
            </Suspense>
        </div>
    )
}

async function OrdersContent({ searchParams }: { searchParams: SearchParams }) {
    if (!(await getIsAdmin())) redirect("/")

    const { status: rawStatus, q = "" } = await searchParams
    const status = STATUSES.find((s) => s === rawStatus)

    const all = await getOrders(status)
    const query = q.trim().toLowerCase()
    const orders = query
        ? all.filter((o) =>
            [String(o.number), o.name, o.email ?? "", o.phone].some((v) =>
                v.toLowerCase().includes(query),
            ),
        )
        : all

    const tabHref = (s?: OrderStatus) => {
        const params = new URLSearchParams()
        if (s) params.set("status", s)
        if (q) params.set("q", q)
        const qs = params.toString()
        return `/admin/orders${qs ? `?${qs}` : ""}`
    }

    return (
        <>
            <form action="/admin/orders" method="get" className="flex max-w-xl gap-2">
                {status && <input type="hidden" name="status" value={status} />}
                <div className="relative flex-1">
                    <Search
                        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden
                    />
                    <Input
                        name="q"
                        defaultValue={q}
                        placeholder="Search by order #, name, email or phone..."
                        aria-label="Search orders"
                        className="pl-9"
                    />
                </div>
                <Button type="submit" variant="outline">Search</Button>
            </form>

            <nav aria-label="Filter by status" className="flex flex-wrap gap-1">
                {[undefined, ...STATUSES].map((s) => {
                    const active = s === status
                    return (
                        <Link
                            key={s ?? "all"}
                            href={tabHref(s)}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                                "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                                active
                                    ? "bg-accent text-primary"
                                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                            )}
                        >
                            {s ? STATUS_LABEL[s] : "All"}
                        </Link>
                    )
                })}
            </nav>

            <div className="overflow-x-auto rounded-xl border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Order</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Items</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {orders.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                                    No orders found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            orders.map((o) => (
                                <TableRow
                                    key={o.id}
                                    className="group relative cursor-pointer transition-colors hover:bg-accent/50 focus-within:bg-accent/50"
                                >
                                    <TableCell>
                                        <Link
                                            href={`/admin/orders/${o.id}`}
                                            aria-label={`Open order #${o.number}`}
                                            className="font-semibold underline-offset-4 transition-colors after:absolute after:inset-0 group-hover:text-primary group-hover:underline focus-visible:outline-none"
                                        >
                                            #{o.number}
                                        </Link>
                                    </TableCell>
                                    <TableCell>
                                        <p className="font-medium">{o.name}</p>
                                        <p className="text-sm text-muted-foreground">{o.email || o.phone}</p>
                                    </TableCell>
                                    <TableCell>{o.items.reduce((n, i) => n + i.quantity, 0)}</TableCell>
                                    <TableCell className="font-medium">{formatPrice(o.total / 100)}</TableCell>
                                    <TableCell><StatusBadge status={o.status} /></TableCell>
                                    <TableCell className="whitespace-nowrap">
                                        {o.createdAt.toLocaleDateString("en-IN", { dateStyle: "medium" })}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </>
    )
}