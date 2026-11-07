"use client"

import Link from "next/link"
import { ShoppingBag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { selectCount, useCartStore, useHydrated } from "@/lib/cart-store"

export function CartButton() {
    const hydrated = useHydrated()
    const count = useCartStore(selectCount)
    const shown = hydrated ? count : 0

    return (
        <Button
            variant="ghost"
            size="icon"
            className="relative"
            aria-label={shown > 0 ? `Cart, ${shown} item${shown === 1 ? "" : "s"}` : "Cart"}
            nativeButton={false}
            render={<Link href="/cart" />}
        >
            <ShoppingBag />
            {shown > 0 && (
                <span
                    aria-hidden
                    className="absolute -top-0.5 -right-0.5 grid min-w-4.5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold leading-4.5 text-primary-foreground"
                >
                    {shown > 99 ? "99+" : shown}
                </span>
            )}
        </Button>
    )
}