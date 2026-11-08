"use server"

import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { serviceSchema, type ServiceFormValues } from "@/lib/zod/service"
import { getIsAdmin } from "@/lib/auth"

function refresh() {
  revalidatePath("/admin/services")
  revalidatePath("/sessions")
  revalidatePath("/")
}

export async function saveServiceAction(id: string | null, values: ServiceFormValues) {
  if (!(await getIsAdmin())) return { ok: false as const, error: "Not allowed." }

  const parsed = serviceSchema.safeParse(values)
  if (!parsed.success) return { ok: false as const, error: "Please check the form and try again." }

  const { options, ...data } = parsed.data
  const optionRows = options.map((o, position) => ({
    durationMinutes: o.durationMinutes,
    price: o.price != null ? Math.round(o.price * 100) : null, // rupees -> paise
    position,
  }))

  try {
    if (id) {
      // Bookings don't point at options, so replacing them is safe.
      await prisma.service.update({
        where: { id },
        data: { ...data, options: { deleteMany: {}, create: optionRows } },
      })
    } else {
      await prisma.service.create({ data: { ...data, options: { create: optionRows } } })
    }
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") {
      return { ok: false as const, field: "slug" as const, error: "That slug is already used by another session." }
    }
    console.error("saveService failed", e)
    return { ok: false as const, error: "Something went wrong saving the session. Please try again." }
  }

  refresh()
  return { ok: true as const }
}

// Show or hide a session on the website
export async function toggleServiceActiveAction(id: string) {
  if (!(await getIsAdmin())) return { ok: false as const, error: "Not allowed." }
  if (typeof id !== "string" || !id) return { ok: false as const, error: "Invalid session." }

  const service = await prisma.service.findUnique({ where: { id }, select: { active: true } })
  if (!service) return { ok: false as const, error: "Session not found." }

  await prisma.service.update({ where: { id }, data: { active: !service.active } })
  refresh()
  return { ok: true as const }
}

// A session that has bookings can't be deleted (it would erase their history). Hide it instead.
export async function deleteServiceAction(id: string) {
  if (!(await getIsAdmin())) return { ok: false as const, error: "Not allowed." }
  if (typeof id !== "string" || !id) return { ok: false as const, error: "Invalid session." }

  const bookings = await prisma.booking.count({ where: { serviceId: id } })
  if (bookings > 0) {
    return {
      ok: false as const,
      error: "This session has bookings, so it can't be deleted. Hide it from the website instead.",
    }
  }

  await prisma.service.delete({ where: { id } })
  refresh()
  return { ok: true as const }
}