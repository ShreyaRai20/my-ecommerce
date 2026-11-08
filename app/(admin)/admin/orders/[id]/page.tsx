import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { Suspense } from "react"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Card } from "@/components/ui/card"
import { StatusBadge } from "@/components/admin/orders/status-badge"
import { OrderStatusControl } from "@/components/admin/orders/order-status-control"
import PlaceholderArt from "@/components/storefront/common/placeholder-art"
import { getIsAdmin } from "@/lib/auth"
import { formatPrice } from "@/lib/format"
import { getOrderById } from "@/lib/orders"

export const metadata: Metadata = { title: "Order" }

type Params = Promise<{ id: string }>

export default function AdminOrderPage({ params }: { params: Params }) {
    return (
        <div className="space-y-6">
            <Link
                href="/admin/orders"
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="size-4" aria-hidden /> Back to orders
            </Link>

            <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
                <OrderContent params={params} />
            </Suspense>
        </div>
    )
}

async function OrderContent({ params }: { params: Params }) {
    if (!(await getIsAdmin())) redirect("/")

    const { id } = await params
    const order = await getOrderById(id)
    if (!order) notFound()

    return (
        <>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="font-heading text-3xl font-bold">Order #{order.number}</h1>
                    <p className="text-sm text-muted-foreground">
                        Placed on {order.createdAt.toLocaleDateString("en-IN", { dateStyle: "medium" })}
                    </p>
                </div>
                <StatusBadge status={order.status} />
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start">
                <Card className="gap-4 p-6">
                    <h2 className="font-heading text-xl font-bold">Items</h2>
                    <ul className="flex flex-col gap-4">
                        {order.items.map((item) => (
                            <li key={item.id} className="flex items-center gap-4">
                                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-accent">
                                    {item.image ? (
                                        <Image src={item.image} alt="" fill sizes="64px" className="object-cover" />
                                    ) : (
                                        <PlaceholderArt className="size-full" />
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-medium">{item.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {item.variantLabel ? `${item.variantLabel} · ` : ""}
                                        {formatPrice(item.unitPrice / 100)} × {item.quantity}
                                    </p>
                                </div>
                                <p className="font-medium">{formatPrice((item.unitPrice * item.quantity) / 100)}</p>
                            </li>
                        ))}
                    </ul>
                    <div className="flex items-baseline justify-between border-t pt-4">
                        <span className="font-semibold">Total</span>
                        <span className="font-heading text-2xl font-bold">{formatPrice(order.total / 100)}</span>
                    </div>
                </Card>

                <div className="space-y-6">
                    <Card className="gap-3 p-6">
                        <h2 className="font-heading text-xl font-bold">Update status</h2>
                        <OrderStatusControl id={order.id} current={order.status} />
                    </Card>

                    <Card className="gap-2 p-6">
                        <h2 className="font-heading text-xl font-bold">Customer</h2>
                        <p className="font-medium">{order.name}</p>
                        <p className="text-sm text-muted-foreground">
                            <a href={`tel:${order.phone}`} className="hover:text-primary">{order.phone}</a>
                            {order.email && (
                                <>
                                    <br />
                                    <a href={`mailto:${order.email}`} className="hover:text-primary">{order.email}</a>
                                </>
                            )}
                        </p>
                    </Card>

                    <Card className="gap-2 p-6">
                        <h2 className="font-heading text-xl font-bold">Delivery address</h2>
                        <p className="text-sm text-muted-foreground">
                            {order.line1}
                            {order.line2 ? `, ${order.line2}` : ""}
                            <br />
                            {order.city}, {order.state} {order.pincode}
                        </p>
                        {order.notes && <p className="mt-2 text-sm text-muted-foreground">Note: {order.notes}</p>}
                    </Card>
                </div>
            </div>
        </>
    )
}