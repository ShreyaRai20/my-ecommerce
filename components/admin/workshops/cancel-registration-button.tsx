"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { cancelRegistrationAction } from "@/app/(admin)/admin/workshops/[id]/registrations/actions"

export function CancelRegistrationButton({ id, name }: { id: string; name: string }) {
    const router = useRouter()
    const [pending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)

    function onClick() {
        if (!window.confirm(`Cancel ${name}'s registration? This frees their seat.`)) return
        setError(null)
        startTransition(async () => {
            const res = await cancelRegistrationAction(id)
            if (!res.ok) setError(res.error)
            router.refresh()
        })
    }

    return (
        <div className="text-right">
            <Button
                variant="outline"
                size="sm"
                className="text-destructive hover:text-destructive"
                disabled={pending}
                onClick={onClick}
            >
                {pending ? "Cancelling…" : "Cancel registration"}
            </Button>
            {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
        </div>
    )
}