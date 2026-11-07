// Save as: app/(store)/cart/page.tsx
import type { Metadata } from "next"
import CartView from "@/components/storefront/cart/cart-view"

export const metadata: Metadata = { title: "Cart" }

export default function CartPage() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <h1 className="mb-8 font-heading text-4xl font-bold tracking-tight">Your cart</h1>
            <CartView />
        </div>
    )
}