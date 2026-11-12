import { connection } from "next/server"
import { prisma } from "@/lib/prisma"

// Numbers shown in the admin menu. Change the rules here if you want different counts.
export async function getAdminBadges() {
    await connection() // read fresh on every request (also marks this as dynamic)

    const [orders, bookings] = await Promise.all([
        // Orders nobody has looked at yet
        prisma.order.count({ where: { status: "PENDING" } }),
        // Confirmed sessions that have not happened yet
        prisma.booking.count({ where: { status: "CONFIRMED", startsAt: { gte: new Date() } } }),
    ])

    return { orders, bookings }
}