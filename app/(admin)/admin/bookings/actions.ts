// app/(admin)/admin/bookings/actions.ts
"use server"

import { revalidatePath } from "next/cache"
import { cancelBookingAsAdmin } from "@/lib/admin-bookings"
import { getIsAdmin } from "@/lib/auth"

export async function cancelBookingAction(id: string) {
  if (!(await getIsAdmin())) return { ok: false as const, error: "Not allowed." }
  if (typeof id !== "string" || !id) return { ok: false as const, error: "Invalid booking." }

  const res = await cancelBookingAsAdmin(id)
  if (res.ok) {
    revalidatePath("/admin/bookings")
    revalidatePath("/admin/availability") // the "N booked" counts change
    // TODO(email): tell the customer their booking was cancelled
  }
  return res
}