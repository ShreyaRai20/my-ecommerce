"use server"

import { auth } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { computeSlots, loadAvailability } from "@/lib/slots"
import { bookingSchema, type BookingValues } from "@/lib/zod/booking"

type Result =
    | { ok: true; startsAt: string; endsAt: string }
    | { ok: false; error: string; code?: "TAKEN" | "AUTH" }

export async function createBookingAction(input: BookingValues): Promise<Result> {
    const { userId } = await auth()
    if (!userId) return { ok: false, code: "AUTH", error: "Please sign in to book a session." }

    const parsed = bookingSchema.safeParse(input)
    if (!parsed.success) return { ok: false, error: "Please check your details and try again." }
    const v = parsed.data

    const option = await prisma.serviceOption.findUnique({
        where: { id: v.optionId },
        include: { service: true },
    })
    if (!option || !option.service.active) return { ok: false, error: "This session isn't available." }
    const service = option.service
    if (service.mode !== "BOTH" && service.mode !== v.mode) {
        return { ok: false, error: "That format isn't offered for this session." }
    }

    const startsAt = new Date(v.startsAt)
    const endsAt = new Date(startsAt.getTime() + option.durationMinutes * 60_000)

    const booking = await prisma.$transaction(
        async (tx) => {
            // One booking at a time: the lock is held until this transaction ends.
            await tx.$executeRaw`SELECT pg_advisory_xact_lock(727001)`

            const { windows, bookings } = await loadAvailability(tx)
            const open = Object.values(computeSlots(option.durationMinutes, windows, bookings, v.mode)).some((slots) =>
                slots.some((s) => s.startsAt === startsAt.toISOString()),
            )
            if (!open) return null

            return tx.booking.create({
                data: {
                    serviceId: service.id,
                    serviceTitle: service.title,
                    startsAt,
                    endsAt,
                    mode: v.mode,
                    clerkUserId: userId,
                    customerName: v.name,
                    email: v.email,
                    phone: v.phone,
                    notes: v.notes,
                },
            })
        },
        { timeout: 10_000 },
    )

    if (!booking) {
        return { ok: false, code: "TAKEN", error: "Sorry, that time was just taken. Please pick another." }
    }

    revalidatePath("/admin/bookings")
    revalidatePath("/admin/availability")
    return { ok: true, startsAt: booking.startsAt.toISOString(), endsAt: booking.endsAt.toISOString() }
}