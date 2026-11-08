// components/admin/bookings/cancel-booking-button.tsx
"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { cancelBookingAction } from "@/app/(admin)/admin/bookings/actions"

export function CancelBookingButton({
    id,
    summary,
    customerName,
    customerPhone,
}: {
    id: string
    summary: string // e.g. "Astrology for Shreya, Tuesday 24 Nov, 12:00 pm to 12:20 pm"
    customerName: string
    customerPhone: string
}) {
    const router = useRouter()
    const [pending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)

    function onClick() {
        const ok = window.confirm(
            `Cancel this booking?\n\n${summary}\n\nThe time becomes available again. ` +
            `Emails aren't sent yet, so please let ${customerName} know on ${customerPhone}.`,
        )
        if (!ok) return

        setError(null)
        startTransition(async () => {
            const res = await cancelBookingAction(id)
            if (!res.ok) setError(res.error)
            router.refresh()
        })
    }

    return (
        <div className="flex flex-col items-end gap-1">
            <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={onClick}
                className="text-destructive hover:text-destructive"
            >
                {pending ? "Cancelling…" : "Cancel booking"}
            </Button>
            {error && (
                <p role="alert" className="max-w-56 text-right text-xs text-destructive">
                    {error}
                </p>
            )}
        </div>
    )
}