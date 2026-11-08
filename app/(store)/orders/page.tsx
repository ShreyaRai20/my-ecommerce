import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { auth } from "@clerk/nextjs/server"
import { Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { StatusBadge } from "@/components/admin/orders/status-badge"
import { formatPrice } from "@/lib/format"
import { getOrdersForUser } from "@/lib/orders"

export const metadata: Metadata = { title: "Your orders" }

export default function OrdersPage() {
    return (
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
            <h1 className="mb-8 font-heading text-4xl font-bold tracking-tight">Your orders</h1>
            <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}>
                <OrdersList />
            </Suspense>
        </div>
    )
}

async function OrdersList() {
    const { userId, redirectToSignIn } = await auth()
    if (!userId) return redirectToSignIn({ returnBackUrl: "/orders" })

    const orders = await getOrdersForUser(userId)

    if (orders.length === 0) {
        return (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed px-6 py-16 text-center">
                <Package className="size-10 text-muted-foreground" aria-hidden />
                <div>
                    <p className="text-lg font-semibold">No orders yet</p>
                    <p className="text-sm text-muted-foreground">
                        When you place an order, you can track it here.
                    </p>
                </div>
                <Button nativeButton={false} render={<Link href="/shop" />}>
                    Start shopping
                </Button>
            </div>
        )
    }

    return (
        <ul className="flex flex-col gap-4">
            {orders.map((o) => {
                const count = o.items.reduce((n, i) => n + i.quantity, 0)
                return (
                    <li key={o.id}>
                        <Link
                            href={`/orders/${o.id}`}
                            className="block rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
                        >
                            <Card className="gap-3 p-5 transition-colors hover:bg-accent/50">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="font-heading text-lg font-bold">Order #{o.number}</p>
                                    <StatusBadge status={o.status} />
                                </div>
                                <p className="truncate text-sm text-muted-foreground">
                                    {o.items.map((i) => i.name).join(", ")}
                                </p>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-muted-foreground">
                                        {o.createdAt.toLocaleDateString("en-IN", { dateStyle: "medium" })} · {count}{" "}
                                        {count === 1 ? "item" : "items"}
                                    </span>
                                    <span className="font-semibold">{formatPrice(o.total / 100)}</span>
                                </div>
                            </Card>
                        </Link>
                    </li>
                )
            })}
        </ul>
    )
}