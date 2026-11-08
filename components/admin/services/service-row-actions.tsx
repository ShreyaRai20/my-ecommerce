"use client"

import Link from "next/link"
import { useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { deleteServiceAction, toggleServiceActiveAction } from "@/app/(admin)/admin/services/actions"

export function ServiceRowActions({ id, title, active }: { id: string; title: string; active: boolean }) {
    const [error, setError] = useState<string | null>(null)
    const [pending, startTransition] = useTransition()

    const toggle = () => {
        setError(null)
        startTransition(async () => {
            const res = await toggleServiceActiveAction(id)
            if (!res.ok) setError(res.error)
        })
    }

    const remove = () => {
        if (!window.confirm(`Delete "${title}"? This can't be undone.`)) return
        setError(null)
        startTransition(async () => {
            const res = await deleteServiceAction(id)
            if (!res.ok) setError(res.error)
        })
    }

    return (
        <div className="flex flex-col items-end gap-1">
            <div className="flex gap-1">
                <Button variant="ghost" size="sm" nativeButton={false} render={<Link href={`/admin/services/${id}`} />}>
                    Edit
                </Button>
                <Button variant="ghost" size="sm" onClick={toggle} disabled={pending}>
                    {active ? "Hide" : "Show"}
                </Button>
                <Button variant="ghost" size="sm" className="text-destructive" onClick={remove} disabled={pending}>
                    Delete
                </Button>
            </div>
            {error && (
                <p role="alert" className="max-w-64 text-right text-xs text-destructive">
                    {error}
                </p>
            )}
        </div>
    )
}