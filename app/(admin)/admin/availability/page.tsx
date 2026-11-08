// app/(admin)/admin/availability/page.tsx
import type { Metadata } from "next"
import { Suspense } from "react"
import { redirect } from "next/navigation"
import { CalendarClock } from "lucide-react"
import { AddAvailabilityForm } from "@/components/admin/availability/add-availability-form"
import { DeleteWindowButton } from "@/components/admin/availability/delete-window-button"
import { dateHeading, dateKey, getUpcomingWindows, timeLabel } from "@/lib/availability"
import { getIsAdmin } from "@/lib/auth"

export const metadata: Metadata = { title: "Availability" }

const MODE_LABEL = {
    BOTH: "Online + in person",
    ONLINE: "Online only",
    IN_PERSON: "In person only",
} as const

export default function AvailabilityPage() {
    return (
        <div className="flex flex-col gap-8">
            <div>
                <h1 className="font-heading text-4xl font-bold tracking-tight">Availability</h1>
                <p className="text-muted-foreground">Set the times customers can book sessions</p>
            </div>

            <AddAvailabilityForm />

            <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}>
                <UpcomingList />
            </Suspense>
        </div>
    )
}

async function UpcomingList() {
    if (!(await getIsAdmin())) redirect("/")

    const windows = await getUpcomingWindows()

    if (windows.length === 0) {
        return (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-16 text-center">
                <CalendarClock className="size-10 text-muted-foreground" aria-hidden />
                <p className="text-lg font-semibold">No open times yet</p>
                <p className="text-sm text-muted-foreground">
                    Add a block above. Customers can&apos;t book until you do.
                </p>
            </div>
        )
    }

    // Group by day (India time)
    const groups = new Map<string, { heading: string; items: typeof windows }>()
    for (const w of windows) {
        const key = dateKey(w.startsAt)
        if (!groups.has(key)) groups.set(key, { heading: dateHeading(w.startsAt), items: [] })
        groups.get(key)!.items.push(w)
    }

    return (
        <section aria-labelledby="upcoming" className="flex flex-col gap-4">
            <h2 id="upcoming" className="font-heading text-2xl font-bold">Upcoming</h2>

            {[...groups.entries()].map(([key, group]) => (
                <div key={key} className="overflow-hidden rounded-xl border bg-card">
                    <h3 className="border-b bg-accent/40 px-5 py-3 text-sm font-semibold">{group.heading}</h3>
                    <ul className="divide-y">
                        {group.items.map((w) => {
                            const range = `${timeLabel(w.startsAt)} to ${timeLabel(w.endsAt)}`
                            return (
                                <li key={w.id} className="flex items-center justify-between gap-3 px-5 py-3">
                                    <div className="flex flex-wrap items-center gap-3">
                                        <span className="font-medium">{range}</span>
                                        <span className="rounded-full border px-2.5 py-1 text-xs font-medium text-muted-foreground">
                                            {MODE_LABEL[w.mode]}
                                        </span>
                                        {w.booked > 0 && (
                                            <span className="rounded-full bg-primary/15 px-2.5 py-1 text-xs font-semibold text-primary">
                                                {w.booked} booked
                                            </span>
                                        )}
                                    </div>
                                    {w.booked > 0 ? (
                                        <span className="text-xs text-muted-foreground">Has bookings</span>
                                    ) : (
                                        <DeleteWindowButton id={w.id} label={`${group.heading}, ${range}`} />
                                    )}
                                </li>
                            )
                        })}
                    </ul>
                </div>
            ))}
        </section>
    )
}