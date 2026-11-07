// app/(admin)/admin/orders/actions.ts
"use server"

import { revalidatePath, updateTag } from "next/cache"
import * as z from "zod"
import { getIsAdmin } from "@/lib/auth"
import { updateOrderStatus } from "@/lib/orders"

const statusSchema = z.enum(["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"])

export async function updateOrderStatusAction(id: string, status: z.infer<typeof statusSchema>) {
  if (!(await getIsAdmin())) return { ok: false as const, error: "Not allowed." }

  const parsed = statusSchema.safeParse(status)
  if (!parsed.success) return { ok: false as const, error: "Invalid status." }

  const res = await updateOrderStatus(id, parsed.data)
  if (res.ok && res.restocked) updateTag("products") // stock changed, refresh the storefront
  revalidatePath("/admin/orders")
  return res
}