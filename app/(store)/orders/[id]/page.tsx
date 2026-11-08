// app/(store)/orders/[id]/page.tsx
import type { Metadata } from "next"
import Link from "next/link"
import Image from "next/image"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { auth } from "@clerk/nextjs/server"
import { CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatPrice } from "@/lib/format"
import PlaceholderArt from "@/components/storefront/common/placeholder-art"
import { canCustomerCancel, getOrderForUser } from "@/lib/orders"
import { CancelOrderButton } from "@/components/storefront/orders/cancel-order-button"
import { OrderTimeline } from "@/components/storefront/orders/order-timeline"

export const metadata: Metadata = { title: "Your order" }

type Params = Promise<{ id: string }>
type SearchParams = Promise<{ placed?: string }>

export default function OrderPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
    return (
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
            <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
                <OrderContent params={params} searchParams={searchParams} />
            </Suspense>
        </div>
    )
}

async function OrderContent({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
    const { userId, redirectToSignIn } = await auth()
    if (!userId) return redirectToSignIn()

    const { id } = await params
    const { placed } = await searchParams

    // Scoped to the signed-in user, so other people's orders return 404.
    const order = await getOrderForUser(userId, id)
    if (!order) notFound()

    return (
        <div className="flex flex-col gap-6">
            {placed && (
                <div className="flex items-start gap-3 rounded-2xl border border-primary/30 bg-accent p-5">
                    <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-primary" aria-hidden />
                    <div>
                        <h1 className="font-heading text-2xl font-bold">Thank you! Your order is placed.</h1>
                        <p className="text-sm text-muted-foreground">
                            We&apos;ll contact you on {order.phone} to confirm it.
                        </p>
                    </div>
                </div>
            )}

            <div>
                {!placed && <h1 className="font-heading text-3xl font-bold">Order #{order.number}</h1>}
                {placed && <p className="font-heading text-xl font-bold">Order #{order.number}</p>}
                <p className="text-sm text-muted-foreground">
                    Placed on {order.createdAt.toLocaleDateString("en-IN", { dateStyle: "medium" })}
                </p>
            </div>

            <Card className="gap-4 p-6">
                <h2 className="font-heading text-xl font-bold">Track your order</h2>
                <OrderTimeline status={order.status} />
            </Card>

            {order.status !== "CANCELLED" && (
                <Card className="gap-3 p-6">
                    <h2 className="font-heading text-xl font-bold">Need to change something?</h2>
                    {canCustomerCancel(order.status) ? (
                        <>
                            <p className="text-sm text-muted-foreground">
                                You can cancel this order until it ships.
                            </p>
                            <CancelOrderButton id={order.id} />
                        </>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            This order has {order.status === "DELIVERED" ? "been delivered" : "shipped"}, so it can
                            no longer be cancelled online. Please contact us for help.
                        </p>
                    )}
                </Card>
            )}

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
                                    {item.variantLabel ? `${item.variantLabel} · ` : ""}Qty {item.quantity}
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

            <Card className="gap-2 p-6">
                <h2 className="font-heading text-xl font-bold">Delivery details</h2>
                <p className="font-medium">{order.name}</p>
                <p className="text-sm text-muted-foreground">
                    {order.line1}
                    {order.line2 ? `, ${order.line2}` : ""}
                    <br />
                    {order.city}, {order.state} {order.pincode}
                    <br />
                    {order.phone}
                </p>
                {order.notes && <p className="mt-2 text-sm text-muted-foreground">Note: {order.notes}</p>}
            </Card>

            <div className="flex flex-wrap gap-2">
                <Button variant="outline" nativeButton={false} render={<Link href="/orders" />}>
                    All orders
                </Button>
                <Button variant="ghost" nativeButton={false} render={<Link href="/shop" />}>
                    Continue shopping
                </Button>
            </div>
        </div>
    )
}