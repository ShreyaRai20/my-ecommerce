import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { currentUser } from "@clerk/nextjs/server"
import { prisma } from "@/lib/prisma"
import { computeSlots, loadAvailability, type Slot, type SlotMode } from "@/lib/slots"
import { BookingPicker } from "@/components/storefront/sessions/booking-picker"


export const metadata: Metadata = { title: "Book a session" }

type Params = Promise<{ slug: string }>

export default function BookSessionPage({ params }: { params: Params }) {
    return (
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
            <Link href="/sessions" className="text-sm text-muted-foreground hover:text-foreground">
                ← All sessions
            </Link>
            <Suspense fallback={<BookingSkeleton />}>
                <BookSession params={params} />
            </Suspense>
        </div>
    )
}

function BookingSkeleton() {
    return (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="h-[520px] animate-pulse rounded-2xl bg-muted" />
            <div className="h-80 animate-pulse rounded-2xl bg-muted" />
        </div>
    )
}

async function BookSession({ params }: { params: Params }) {
    const { slug } = await params

    const service = await prisma.service.findFirst({
        where: { slug, active: true },
        include: { options: { orderBy: { position: "asc" } } },
    })
    if (!service) notFound()
    if (service.options.length === 0) {
        return <p className="mt-10 text-muted-foreground">This session isn&apos;t open for booking yet.</p>
    }

    // Open times for every session length, so switching length is instant.
    const { windows, bookings } = await loadAvailability()
    const slotsByOption: Record<string, Record<SlotMode, Record<string, Slot[]>>> = {}
    for (const o of service.options) {
        slotsByOption[o.id] = {
            IN_PERSON: computeSlots(o.durationMinutes, windows, bookings, "IN_PERSON"),
            ONLINE: computeSlots(o.durationMinutes, windows, bookings, "ONLINE"),
        }
    }

    const user = await currentUser()

    return (
        <BookingPicker
            title={service.title}
            shortDescription={service.shortDescription}
            description={service.description}
            serviceMode={service.mode}
            options={service.options.map((o) => ({
                id: o.id,
                durationMinutes: o.durationMinutes,
                price: o.price,
            }))}
            slotsByOption={slotsByOption}
            signedIn={!!user}
            defaults={{
                name: user?.fullName ?? "",
                email: user?.primaryEmailAddress?.emailAddress ?? "",
                phone: user?.primaryPhoneNumber?.phoneNumber ?? "",
            }}
        />
    )
}