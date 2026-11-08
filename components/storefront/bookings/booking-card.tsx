"use client"

import { useState, useTransition } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { cancelBookingAction } from "@/app/(store)/bookings/actions"

export type BookingView = {
    id: string
    title: string
    startsAt: string // ISO
    durationMinutes: number
    mode: "IN_PERSON" | "ONLINE"
    status: "CONFIRMED" | "CANCELLED"
    upcoming: boolean
    canCancel: boolean
}

const pill = {
    green: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-transparent",
    red: "bg-red-500/15 text-red-700 dark:text-red-400 border-transparent",
    muted: "bg-muted text-muted-foreground border-transparent",
}

const whenLabel = (iso: string) =>
    new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata",
    }).format(new Date(iso))

export function BookingCard({ booking }: { booking: BookingView }) {
    const [pending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)
    const when = whenLabel(booking.startsAt)

    const status =
        booking.status === "CANCELLED"
            ? { label: "Cancelled", className: pill.red }
            : booking.upcoming
                ? { label: "Confirmed", className: pill.green }
                : { label: "Completed", className: pill.muted }

    function cancel() {
        if (!window.confirm(`Cancel your ${booking.title} session on ${when}?`)) return
        setError(null)
        startTransition(async () => {
            const res = await cancelBookingAction(booking.id)
            if (!res.ok) setError(res.error)
        })
    }

    return (
        <Card className={cn("gap-3 p-5", booking.status === "CANCELLED" && "opacity-70")}>
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="font-heading text-xl font-bold">{booking.title}</h3>
                    <p className="mt-1 font-semibold">{when} IST</p>
                    <p className="text-sm text-muted-foreground">
                        {booking.durationMinutes} min · {booking.mode === "ONLINE" ? "Online" : "In person"}
                    </p>
                </div>
                <Badge className={status.className}>{status.label}</Badge>
            </div>

            {booking.canCancel && (
                <div>
                    <Button type="button" variant="outline" disabled={pending} onClick={cancel}>
                        {pending ? "Cancelling…" : "Cancel booking"}
                    </Button>
                </div>
            )}

            {booking.upcoming && !booking.canCancel && (
                <p className="text-sm text-muted-foreground">
                    This session starts soon. To change it, please contact Dr. Geetanjali.
                </p>
            )}

            {error && (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
        </Card>
    )
}