"use server"

import { revalidatePath } from "next/cache"
import { createWindows, deleteWindow } from "@/lib/availability"
import { availabilitySchema, type AvailabilityValues } from "@/lib/zod/availability"
import { getIsAdmin } from "@/lib/auth"

export async function addAvailabilityAction(input: AvailabilityValues) {
  if (!(await getIsAdmin())) return { ok: false as const, error: "Not allowed." }

  const parsed = availabilitySchema.safeParse(input)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return { ok: false as const, error: issue.message }
  }

  const res = await createWindows(parsed.data)
  if (res.ok) revalidatePath("/admin/availability")
  return res
}

export async function deleteAvailabilityAction(id: string) {
  if (!(await getIsAdmin())) return { ok: false as const, error: "Not allowed." }
  if (typeof id !== "string" || !id) return { ok: false as const, error: "Invalid block." }

  const res = await deleteWindow(id)
  if (res.ok) revalidatePath("/admin/availability")
  return res
}