"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { cancelMyOrderAction } from "@/app/(store)/orders/actions"

export function CancelOrderButton({ id }: { id: string }) {
    const router = useRouter()
    const [error, setError] = useState<string | null>(null)
    const [pending, startTransition] = useTransition()

    const cancel = () => {
        if (!window.confirm("Cancel this order? This can't be undone.")) return
        setError(null)
        startTransition(async () => {
            const res = await cancelMyOrderAction(id)
            if (res.ok) router.refresh()
            else setError(res.error)
        })
    }

    return (
        <div className="space-y-2">
            <Button variant="outline" className="text-destructive" onClick={cancel} disabled={pending}>
                {pending ? "Cancelling…" : "Cancel order"}
            </Button>
            {error && (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
        </div>
    )
}