"use server"

import { auth } from "@clerk/nextjs/server"
import { updateTag } from "next/cache"
import { checkoutSchema, type CheckoutValues } from "@/lib/zod/checkout"
import { createOrder, OrderError } from "@/lib/orders"

export async function placeOrderAction(values: CheckoutValues) {
  const { userId } = await auth()
  if (!userId) return { ok: false as const, error: "Please sign in to place an order." }

  const parsed = checkoutSchema.safeParse(values)
  if (!parsed.success) return { ok: false as const, error: "Please check your details and try again." }

  try {
    const order = await createOrder(userId, parsed.data)
    updateTag("products") // stock changed, so refresh the storefront cache
    return { ok: true as const, orderId: order.id, orderNumber: order.number }
  } catch (e) {
    if (e instanceof OrderError) return { ok: false as const, error: e.message }
    // Anything else (database error, timeout): log it and show a message instead of failing silently.
    console.error("placeOrder failed", e)
    return {
      ok: false as const,
      error: "Something went wrong placing your order. Please try again.",
    }
  }
}