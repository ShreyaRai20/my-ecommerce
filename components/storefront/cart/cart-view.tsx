// components/storefront/cart/cart-view.tsx
"use client"

import Link from "next/link"
import Image from "next/image"
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatPrice } from "@/lib/format"
import { selectSubtotal, useCartStore, useHydrated } from "@/lib/cart-store"
import PlaceholderArt from "@/components/storefront/common/placeholder-art"

export default function CartView() {
    const hydrated = useHydrated()
    const items = useCartStore((s) => s.items)
    const subtotal = useCartStore(selectSubtotal)
    const setQty = useCartStore((s) => s.setQty)
    const remove = useCartStore((s) => s.remove)

    if (!hydrated) return <CartSkeleton />

    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed px-6 py-16 text-center">
                <ShoppingBag className="size-10 text-muted-foreground" aria-hidden />
                <div>
                    <p className="text-lg font-semibold">Your cart is empty</p>
                    <p className="text-sm text-muted-foreground">
                        Browse the shop and add something you like.
                    </p>
                </div>
                <Button nativeButton={false} render={<Link href="/shop" />}>
                    Continue shopping
                </Button>
            </div>
        )
    }

    const hasUnavailable = items.some((i) => i.unavailable)

    return (
        <div className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start">
            <ul className="flex flex-col gap-4">
                {items.map((item) => (
                    <li key={item.key}>
                        <Card className="flex-row items-center gap-4 p-4">
                            <Link
                                href={`/shop/${item.slug}`}
                                tabIndex={-1}
                                aria-hidden
                                className="relative block size-20 shrink-0 overflow-hidden rounded-lg bg-accent sm:size-24"
                            >
                                {item.image ? (
                                    <Image src={item.image} alt="" fill sizes="96px" className="object-cover" />
                                ) : (
                                    <PlaceholderArt className="size-full" />
                                )}
                            </Link>

                            <div className="flex min-w-0 flex-1 flex-col gap-1">
                                <p className="text-sm text-muted-foreground">{item.category}</p>
                                <Link
                                    href={`/shop/${item.slug}`}
                                    className="truncate font-semibold hover:underline"
                                >
                                    {item.name}
                                </Link>
                                {item.size && (
                                    <p className="text-sm text-muted-foreground">Size: {item.size}</p>
                                )}
                                {item.unavailable && (
                                    <p role="alert" className="text-sm font-medium text-destructive">
                                        No longer available. Please remove it to continue.
                                    </p>
                                )}

                                <div className="mt-2 flex items-center gap-3">
                                    <div className="flex h-9 items-center rounded-lg border bg-card">
                                        <button
                                            type="button"
                                            aria-label={`Decrease quantity of ${item.name}`}
                                            disabled={item.qty <= 1}
                                            onClick={() => setQty(item.key, item.qty - 1)}
                                            className="grid h-full w-9 place-items-center text-muted-foreground disabled:opacity-40"
                                        >
                                            <Minus className="size-3.5" />
                                        </button>
                                        <span aria-live="polite" className="w-7 text-center text-sm font-semibold">
                                            {item.qty}
                                        </span>
                                        <button
                                            type="button"
                                            aria-label={`Increase quantity of ${item.name}`}
                                            disabled={item.qty >= item.stock || item.qty >= 10}
                                            onClick={() => setQty(item.key, item.qty + 1)}
                                            className="grid h-full w-9 place-items-center text-muted-foreground disabled:opacity-40"
                                        >
                                            <Plus className="size-3.5" />
                                        </button>
                                    </div>

                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label={`Remove ${item.name}`}
                                        onClick={() => remove(item.key)}
                                    >
                                        <Trash2 />
                                    </Button>
                                </div>
                            </div>

                            <div className="self-start text-right sm:self-center">
                                <p className="font-heading text-lg font-bold">
                                    {formatPrice(item.price * item.qty)}
                                </p>
                                {item.qty > 1 && (
                                    <p className="text-xs text-muted-foreground">
                                        {formatPrice(item.price)} each
                                    </p>
                                )}
                            </div>
                        </Card>
                    </li>
                ))}
            </ul>

            <Card className="gap-4 p-6 lg:sticky lg:top-24">
                <h2 className="font-heading text-xl font-bold">Order summary</h2>
                <dl className="flex flex-col gap-2 text-sm">
                    <div className="flex justify-between">
                        <dt className="text-muted-foreground">Subtotal</dt>
                        <dd className="font-medium">{formatPrice(subtotal)}</dd>
                    </div>
                    <div className="flex justify-between">
                        <dt className="text-muted-foreground">Shipping</dt>
                        <dd className="text-muted-foreground">Calculated at checkout</dd>
                    </div>
                </dl>
                <div className="flex items-baseline justify-between border-t pt-4">
                    <span className="font-semibold">Total</span>
                    <span className="font-heading text-2xl font-bold">{formatPrice(subtotal)}</span>
                </div>
                {hasUnavailable ? (
                    <Button size="lg" className="h-12 w-full" disabled>
                        Checkout
                    </Button>
                ) : (
                    <Button size="lg" className="h-12 w-full" nativeButton={false} render={<Link href="/checkout" />}>
                        Checkout
                    </Button>
                )}
                <Button variant="ghost" nativeButton={false} render={<Link href="/shop" />}>
                    Continue shopping
                </Button>
            </Card>
        </div>
    )
}

function CartSkeleton() {
    return (
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
            <div className="flex flex-col gap-4">
                {Array.from({ length: 2 }).map((_, i) => (
                    <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />
                ))}
            </div>
            <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
    )
}