"use server"

import { auth } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { CANCEL_CUTOFF_MIN } from "@/lib/slots"

type Result = { ok: true } | { ok: false; error: string }

export async function cancelBookingAction(id: string): Promise<Result> {
    const { userId } = await auth()
    if (!userId) return { ok: false, error: "Please sign in." }

    // Only the customer's own booking can be found here.
    const booking = await prisma.booking.findFirst({ where: { id, clerkUserId: userId } })
    if (!booking) return { ok: false, error: "Booking not found." }
    if (booking.status === "CANCELLED") return { ok: true }

    if (booking.startsAt.getTime() - Date.now() < CANCEL_CUTOFF_MIN * 60_000) {
        return {
            ok: false,
            error: "It's too close to the start time to cancel online. Please contact Dr. Geetanjali.",
        }
    }

    await prisma.booking.updateMany({
        where: { id, clerkUserId: userId, status: "CONFIRMED" },
        data: { status: "CANCELLED", cancelledBy: "CUSTOMER", cancelledAt: new Date() },
    })

    revalidatePath("/bookings")
    revalidatePath("/admin/bookings")
    return { ok: true }
}