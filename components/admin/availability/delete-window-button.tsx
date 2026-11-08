"use client"

import { useState, useTransition } from "react"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { deleteAvailabilityAction } from "@/app/(admin)/admin/availability/actions"

export function DeleteWindowButton({ id, label }: { id: string; label: string }) {
    const [error, setError] = useState<string | null>(null)
    const [pending, startTransition] = useTransition()

    const remove = () => {
        if (!window.confirm(`Delete ${label}?`)) return
        setError(null)
        startTransition(async () => {
            const res = await deleteAvailabilityAction(id)
            if (!res.ok) setError(res.error)
        })
    }

    return (
        <div className="flex flex-col items-end gap-1">
            <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete ${label}`}
                className="text-muted-foreground hover:text-destructive"
                onClick={remove}
                disabled={pending}
            >
                <Trash2 />
            </Button>
            {error && (
                <p role="alert" className="max-w-56 text-right text-xs text-destructive">
                    {error}
                </p>
            )}
        </div>
    )
}