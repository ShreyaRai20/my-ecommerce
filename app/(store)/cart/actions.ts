// app/(store)/cart/actions.ts
"use server"

import { auth } from "@clerk/nextjs/server"
import * as z from "zod"
import { clearCart, getCart, mergeGuestCart, setCartItem } from "@/lib/cart"

const lineSchema = z.object({
  productId: z.string().min(1),
  size: z.string().max(40).optional(),
  quantity: z.number().int().min(0).max(10),
})

export async function getCartAction() {
  const { userId } = await auth()
  if (!userId) return null
  return getCart(userId)
}

export async function setCartItemAction(input: z.infer<typeof lineSchema>) {
  const { userId } = await auth()
  if (!userId) return { ok: false as const, error: "Please sign in." }

  const parsed = lineSchema.safeParse(input)
  if (!parsed.success) return { ok: false as const, error: "Invalid cart item." }

  return setCartItem(userId, parsed.data)
}

// Called once right after sign-in with the browser cart. Returns the merged saved cart,
// or null if the user isn't signed in (so the browser cart is left alone).
export async function mergeGuestCartAction(items: z.infer<typeof lineSchema>[]) {
  const { userId } = await auth()
  if (!userId) return null

  const parsed = z.array(lineSchema).max(30).safeParse(items)
  if (parsed.success) await mergeGuestCart(userId, parsed.data)
  return getCart(userId)
}

export async function clearCartAction() {
  const { userId } = await auth()
  if (!userId) return { ok: false as const }
  await clearCart(userId)
  return { ok: true as const }
}