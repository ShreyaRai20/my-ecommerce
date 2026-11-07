// app/(store)/checkout/page.tsx
import type { Metadata } from "next"
import { Suspense } from "react"
import { auth, currentUser } from "@clerk/nextjs/server"
import CheckoutForm from "@/components/storefront/checkout/checkout-form"

export const metadata: Metadata = { title: "Checkout" }

export default function CheckoutPage() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <h1 className="mb-8 font-heading text-4xl font-bold tracking-tight">Checkout</h1>
            <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
                <CheckoutContent />
            </Suspense>
        </div>
    )
}

// Signed-out visitors are sent to sign in, then come back here. Their cart stays in the browser.
async function CheckoutContent() {
    const { userId, redirectToSignIn } = await auth()
    if (!userId) return redirectToSignIn({ returnBackUrl: "/checkout" })

    const user = await currentUser()
    return (
        <CheckoutForm
            defaultName={user?.fullName ?? ""}
            defaultEmail={user?.primaryEmailAddress?.emailAddress ?? ""}
        />
    )
}