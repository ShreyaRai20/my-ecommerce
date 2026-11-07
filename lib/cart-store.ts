// lib/cart-store.ts
import { useSyncExternalStore } from "react"
import { create } from "zustand"
import { createJSONStorage, persist } from "zustand/middleware"

export type CartItem = {
    key: string // productId, or productId:size when a size is chosen
    productId: string
    slug: string
    name: string
    category: string
    price: number
    size?: string
    qty: number
    stock: number
    image?: string // main product image URL
    unavailable?: boolean // set when a saved item can't be bought anymore
}

type NewItem = Omit<CartItem, "key" | "qty">

type CartState = {
    items: CartItem[]
    add: (item: NewItem, qty?: number) => void
    setQty: (key: string, qty: number) => void
    remove: (key: string) => void
    clear: () => void
}

export const makeKey = (productId: string, size?: string) =>
    size ? `${productId}:${size}` : productId

export const useCartStore = create<CartState>()(
    persist(
        (set) => ({
            items: [],

            add: (item, qty = 1) =>
                set((state) => {
                    const key = makeKey(item.productId, item.size)
                    const existing = state.items.find((i) => i.key === key)
                    if (existing) {
                        return {
                            items: state.items.map((i) =>
                                i.key === key
                                    ? {
                                          ...i,
                                          // refresh with the latest product data
                                          price: item.price,
                                          stock: item.stock,
                                          image: item.image ?? i.image,
                                          unavailable: undefined,
                                          qty: Math.min(item.stock, i.qty + qty),
                                      }
                                    : i,
                            ),
                        }
                    }
                    return {
                        items: [...state.items, { ...item, key, qty: Math.min(item.stock, qty) }],
                    }
                }),

            setQty: (key, qty) =>
                set((state) => ({
                    items: state.items.map((i) =>
                        i.key === key ? { ...i, qty: Math.max(1, Math.min(i.stock, qty)) } : i,
                    ),
                })),

            remove: (key) => set((state) => ({ items: state.items.filter((i) => i.key !== key) })),

            clear: () => set({ items: [] }),
        }),
        {
            name: "cart",
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({ items: state.items }),
        },
    ),
)

export const selectCount = (s: CartState) => s.items.reduce((n, i) => n + i.qty, 0)
export const selectSubtotal = (s: CartState) => s.items.reduce((n, i) => n + i.price * i.qty, 0)

// The cart lives in localStorage, so the server can't know it. Components should only
// render cart data once this is true, otherwise server and client HTML won't match.
const noopSubscribe = () => () => {}
export function useHydrated() {
    return useSyncExternalStore(
        noopSubscribe,
        () => true,
        () => false,
    )
}