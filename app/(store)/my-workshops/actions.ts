"use server"

import { revalidatePath, updateTag } from "next/cache"
import { auth } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"

export async function cancelMyRegistrationAction(
  registrationId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { userId } = await auth()
  if (!userId) return { ok: false, error: "Please sign in" }

  const reg = await prisma.workshopRegistration.findUnique({
    where: { id: registrationId },
    include: {
      workshop: {
        select: {
          datesAnnounced: true,
          days: { orderBy: { startsAt: "asc" }, take: 1, select: { startsAt: true } },
        },
      },
    },
  })
  if (!reg || reg.clerkUserId !== userId) return { ok: false, error: "Registration not found" }
  if (reg.status === "CANCELLED") return { ok: true }

  const first = reg.workshop.datesAnnounced ? reg.workshop.days[0] : undefined
  if (first && first.startsAt.getTime() <= Date.now()) {
    return { ok: false, error: "This workshop has already started." }
  }

  await prisma.workshopRegistration.update({
    where: { id: reg.id },
    data: { status: "CANCELLED", cancelledBy: "CUSTOMER", cancelledAt: new Date() },
  })

  updateTag("workshops")
  revalidatePath("/my-workshops")
  return { ok: true }
}