"use server"

import { auth } from "@clerk/nextjs/server"
import { revalidatePath, updateTag } from "next/cache"
import { cancelOrderForUser } from "@/lib/orders"

export async function cancelMyOrderAction(id: string) {
  const { userId } = await auth()
  if (!userId) return { ok: false as const, error: "Please sign in." }
  if (typeof id !== "string" || !id) return { ok: false as const, error: "Invalid order." }

  const res = await cancelOrderForUser(userId, id)
  if (res.ok) {
    updateTag("products") // stock changed, refresh the storefront
    revalidatePath("/orders")
    revalidatePath(`/orders/${id}`)
    revalidatePath("/admin/orders")
  }
  return res
}