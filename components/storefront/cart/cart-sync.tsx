// Mount once in app/(store)/layout.tsx. It keeps the browser cart and the saved cart in step:
//  - on sign-in: merges a guest cart into the saved cart, then shows the saved cart
//  - while signed in: sends cart changes to the server
//  - on sign-out: empties the browser cart so the next person on this computer doesn't see it
"use client"

import { useEffect, useRef } from "react"
import { useAuth } from "@clerk/nextjs"
import { makeKey, useCartStore, type CartItem } from "@/lib/cart-store"
import { mergeGuestCartAction, setCartItemAction } from "@/app/(store)/cart/actions"
import type { CartLine } from "@/lib/cart"

const OWNER_KEY = "cart-owner" // which user the browser cart currently belongs to

type Change = { productId: string; size?: string; quantity: number }

function toCartItem(l: CartLine): CartItem {
    return {
        key: makeKey(l.productId, l.size || undefined),
        productId: l.productId,
        slug: l.slug,
        name: l.name,
        category: l.category,
        price: l.unitPrice,
        size: l.size || undefined,
        qty: Math.max(1, Math.min(l.quantity, l.stock || l.quantity)),
        stock: l.stock,
        image: l.image ?? undefined,
        unavailable: l.available ? undefined : true,
    }
}

export default function CartSync() {
    const { isLoaded, isSignedIn, userId } = useAuth()
    const syncedFor = useRef<string | null>(null) // user the cart is currently synced for
    const inFlight = useRef<string | null>(null) // user whose sync is running right now
    const applying = useRef(false) // true while we write server data into the store
    const dirty = useRef(new Map<string, Change>())
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

    // 1) Sign-in / sign-out
    useEffect(() => {
        if (!isLoaded) return

        if (!isSignedIn || !userId) {
            syncedFor.current = null
            inFlight.current = null
            // The cart belonged to a user who has signed out: empty it.
            if (localStorage.getItem(OWNER_KEY)) {
                localStorage.removeItem(OWNER_KEY)
                useCartStore.getState().clear()
            }
            return
        }

        // Already synced, or a sync is already running (React Strict Mode runs effects twice in dev)
        if (syncedFor.current === userId || inFlight.current === userId) return
        inFlight.current = userId

            ; (async () => {
                const owner = localStorage.getItem(OWNER_KEY)

                // A different account's cart: drop it, never merge it.
                if (owner && owner !== userId) useCartStore.getState().clear()

                // Merge only a guest cart. If the cart already belongs to this user,
                // the server copy is the truth and merging again would double quantities.
                const local =
                    owner === userId
                        ? []
                        : useCartStore.getState().items.map((i) => ({
                            productId: i.productId,
                            size: i.size,
                            quantity: i.qty,
                        }))

                try {
                    const lines = await mergeGuestCartAction(local)
                    // Server couldn't answer, or the user changed while we waited
                    if (!lines || inFlight.current !== userId) return

                    applying.current = true
                    try {
                        useCartStore.setState({ items: lines.map(toCartItem) })
                    } finally {
                        applying.current = false
                    }

                    localStorage.setItem(OWNER_KEY, userId)
                    syncedFor.current = userId
                } catch {
                    // Network problem: leave the browser cart as it is. It will sync on the next page load.
                } finally {
                    if (inFlight.current === userId) inFlight.current = null
                }
            })()
    }, [isLoaded, isSignedIn, userId])

    // 2) While signed in, send changes to the server (batched a moment after the last click)
    useEffect(() => {
        async function flush() {
            const changes = [...dirty.current.values()]
            dirty.current.clear()
            for (const c of changes) {
                try {
                    await setCartItemAction(c)
                } catch {
                    // ignore: the next change or the next load will sync it
                }
            }
        }

        const unsubscribe = useCartStore.subscribe((state, prev) => {
            if (applying.current || !syncedFor.current) return

            const before = new Map(prev.items.map((i) => [i.key, i]))
            const after = new Map(state.items.map((i) => [i.key, i]))

            for (const [key, item] of after) {
                const old = before.get(key)
                if (!old || old.qty !== item.qty) {
                    dirty.current.set(key, { productId: item.productId, size: item.size, quantity: item.qty })
                }
            }
            for (const [key, item] of before) {
                if (!after.has(key)) {
                    dirty.current.set(key, { productId: item.productId, size: item.size, quantity: 0 })
                }
            }

            clearTimeout(timer.current)
            timer.current = setTimeout(flush, 400)
        })

        return () => {
            unsubscribe()
            clearTimeout(timer.current)
        }
    }, [])

    return null
}