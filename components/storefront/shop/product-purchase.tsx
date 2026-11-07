// components/storefront/shop/product-purchase.tsx
"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Check, Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { formatPrice } from "@/lib/format"
import { useCartStore } from "@/lib/cart-store"

type Variant = { label: string; priceDelta: number; stock: number }

type Props = {
    productId: string
    slug: string
    name: string
    category: string
    price: number
    stock: number // used when the product has no variants
    variants?: Variant[]
    image?: string
}

export function ProductPurchase({ productId, slug, name, category, price, stock, variants, image }: Props) {
    const router = useRouter()
    const addToCart = useCartStore((s) => s.add)
    const hasVariants = !!variants && variants.length > 0
    const [size, setSize] = useState<string | undefined>(variants?.[0]?.label)
    const [qty, setQty] = useState(1)
    const [added, setAdded] = useState(false)
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

    // Price and stock follow the selected size.
    const current = hasVariants ? variants.find((v) => v.label === size) : undefined
    const unitPrice = price + (current?.priceDelta ?? 0)
    const availableStock = hasVariants ? (current?.stock ?? 0) : stock
    const soldOut = availableStock <= 0
    const showSizePrice = hasVariants && variants.some((v) => v.priceDelta !== 0)

    useEffect(() => () => clearTimeout(timer.current), [])

    function chooseSize(label: string) {
        setSize(label)
        setQty(1)
    }

    function put() {
        addToCart({ productId, slug, name, category, price: unitPrice, size, stock: availableStock }, qty)
    }

    function handleAdd() {
        put()
        setAdded(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setAdded(false), 1800)
    }

    function handleBuyNow() {
        put()
        router.push("/checkout")
    }

    return (
        <div className="flex flex-col gap-6">
            {hasVariants && (
                <div className="flex flex-col gap-3">
                    <span id="size-label" className="text-sm font-medium text-muted-foreground">
                        Bead size
                    </span>
                    <div role="radiogroup" aria-labelledby="size-label" className="flex flex-wrap gap-3">
                        {variants.map((v) => (
                            <button
                                key={v.label}
                                type="button"
                                role="radio"
                                aria-checked={size === v.label}
                                disabled={v.stock <= 0}
                                onClick={() => chooseSize(v.label)}
                                className={cn(
                                    "rounded-lg border px-5 py-3 text-sm font-medium transition-colors disabled:opacity-40 disabled:line-through",
                                    size === v.label
                                        ? "border-primary/40 bg-accent text-primary"
                                        : "bg-card text-muted-foreground hover:border-primary/40",
                                )}
                            >
                                {v.label}
                            </button>
                        ))}
                    </div>
                    {showSizePrice && (
                        <p className="text-sm text-muted-foreground">
                            Price for this size: <span className="font-semibold text-foreground">{formatPrice(unitPrice)}</span>
                        </p>
                    )}
                </div>
            )}

            <div className="flex flex-wrap items-stretch gap-3">
                <div className="flex h-12 items-center rounded-lg border bg-card">
                    <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={qty <= 1}
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="grid h-full w-11 place-items-center text-muted-foreground disabled:opacity-40"
                    >
                        <Minus className="size-4" />
                    </button>
                    <span aria-live="polite" className="w-8 text-center text-sm font-semibold">
                        {qty}
                    </span>
                    <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={qty >= availableStock || qty >= 10}
                        onClick={() => setQty((q) => Math.min(availableStock, 10, q + 1))}
                        className="grid h-full w-11 place-items-center text-muted-foreground disabled:opacity-40"
                    >
                        <Plus className="size-4" />
                    </button>
                </div>

                <Button size="lg" className="h-12 min-w-40 flex-1" disabled={soldOut} onClick={handleAdd}>
                    {soldOut ? (
                        "Sold out"
                    ) : added ? (
                        <>
                            <Check /> Added
                        </>
                    ) : (
                        "Add to cart"
                    )}
                </Button>
                <Button
                    size="lg"
                    variant="outline"
                    className="h-12 flex-1 sm:flex-none sm:px-10"
                    disabled={soldOut}
                    onClick={handleBuyNow}
                >
                    Buy now
                </Button>
            </div>
        </div>
    )
}