"use server"

import { revalidatePath, updateTag } from "next/cache"
import { getIsAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function cancelRegistrationAction(
  registrationId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!(await getIsAdmin())) return { ok: false, error: "Not allowed" }

  const reg = await prisma.workshopRegistration.findUnique({
    where: { id: registrationId },
    select: { id: true, status: true, workshopId: true },
  })
  if (!reg) return { ok: false, error: "Registration not found" }
  if (reg.status === "CANCELLED") return { ok: true }

  await prisma.workshopRegistration.update({
    where: { id: reg.id },
    data: { status: "CANCELLED", cancelledBy: "ADMIN", cancelledAt: new Date() },
  })

  updateTag("workshops")
  revalidatePath(`/admin/workshops/${reg.workshopId}/registrations`)
  revalidatePath("/admin/workshops")
  return { ok: true }
}