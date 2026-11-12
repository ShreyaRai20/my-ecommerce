"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"

import { Button } from "@/components/ui/button"
import { cancelMyRegistrationAction } from "@/app/(store)/my-workshops/actions"

export function CancelMyRegistrationButton({ id, title }: { id: string; title: string }) {
    const router = useRouter()
    const [pending, startTransition] = useTransition()
    const [error, setError] = useState<string | null>(null)

    function onClick() {
        if (!window.confirm(`Cancel your registration for ${title}?`)) return
        setError(null)
        startTransition(async () => {
            const res = await cancelMyRegistrationAction(id)
            if (!res.ok) setError(res.error)
            router.refresh()
        })
    }

    return (
        <div>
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