"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Check, Minus, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useCartStore } from "@/lib/cart-store"

type Props = {
    productId: string
    slug: string
    name: string
    category: string
    price: number
    stock: number
    sizes?: string[]
    defaultSize?: string
}

export function ProductPurchase({
    productId,
    slug,
    name,
    category,
    price,
    stock,
    sizes,
    defaultSize,
}: Props) {
    const router = useRouter()
    const addToCart = useCartStore((s) => s.add)
    const [size, setSize] = useState(defaultSize ?? sizes?.[0])
    const [qty, setQty] = useState(1)
    const [added, setAdded] = useState(false)
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
    const soldOut = stock <= 0

    useEffect(() => () => clearTimeout(timer.current), [])

    function put() {
        addToCart({ productId, slug, name, category, price, size, stock }, qty)
    }

    function handleAdd() {
        put()
        setAdded(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setAdded(false), 1800)
    }

    function handleBuyNow() {
        put()
        router.push("/cart")
    }

    return (
        <div className="flex flex-col gap-6">
            {sizes && sizes.length > 0 && (
                <div className="flex flex-col gap-3">
                    <span id="size-label" className="text-sm font-medium text-muted-foreground">
                        Bead size
                    </span>
                    <div role="radiogroup" aria-labelledby="size-label" className="flex flex-wrap gap-3">
                        {sizes.map((s) => (
                            <button
                                key={s}
                                type="button"
                                role="radio"
                                aria-checked={size === s}
                                onClick={() => setSize(s)}
                                className={cn(
                                    "rounded-lg border px-5 py-3 text-sm font-medium transition-colors",
                                    size === s
                                        ? "border-primary/40 bg-accent text-primary"
                                        : "bg-card text-muted-foreground hover:border-primary/40",
                                )}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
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
                        disabled={qty >= stock}
                        onClick={() => setQty((q) => Math.min(stock, q + 1))}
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