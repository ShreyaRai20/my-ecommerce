"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Users } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cancelRegistrationAction } from "@/app/(admin)/admin/workshops/[id]/registrations/actions"
import type { RegistrationRow } from "@/lib/workshops"

export function RegistrationsTable({ rows }: { rows: RegistrationRow[] }) {
    const router = useRouter()
    const [pending, startTransition] = useTransition()
    const [busyId, setBusyId] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    function cancel(row: RegistrationRow) {
        if (!window.confirm(`Cancel ${row.name}'s registration? This frees their seat.`)) return
        setError(null)
        setBusyId(row.id)
        startTransition(async () => {
            const res = await cancelRegistrationAction(row.id)
            if (!res.ok) setError(res.error)
            setBusyId(null)
            router.refresh()
        })
    }

    return (
        <div className="space-y-3">
            {error && (
                <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {error}
                </p>
            )}

            <div className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left">
                        <thead className="border-b border-border bg-muted/40">
                            <tr className="text-xs font-medium text-muted-foreground">
                                <th className="px-4 py-3">Name</th>
                                <th className="px-4 py-3">Phone</th>
                                <th className="px-4 py-3">Registered</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3" />
                            </tr>
                        </thead>

                        <tbody>
                            {rows.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-16 text-center">
                                        <Users className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />
                                        <p className="font-medium">No registrations yet</p>
                                        <p className="mt-1 text-sm text-muted-foreground">
                                            People who register for this workshop will appear here.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                rows.map((r) => {
                                    const cancelled = r.status === "CANCELLED"
                                    return (
                                        <tr
                                            key={r.id}
                                            className="border-b border-border last:border-0 hover:bg-secondary/40"
                                        >
                                            <td className="px-4 py-4">
                                                <div className={cancelled ? "font-medium text-muted-foreground" : "font-medium"}>
                                                    {r.name}
                                                </div>
                                                <a
                                                    href={`mailto:${r.email}`}
                                                    className="mt-0.5 block text-xs text-primary hover:underline"
                                                >
                                                    {r.email}
                                                </a>
                                                {r.message && (
                                                    <p className="mt-1 max-w-sm text-xs text-muted-foreground">
                                                        “{r.message}”
                                                    </p>
                                                )}
                                            </td>

                                            <td className="px-4 py-4 text-sm">
                                                <a href={`tel:${r.phone}`} className="text-primary hover:underline">
                                                    {r.phone}
                                                </a>
                                            </td>

                                            <td className="px-4 py-4 text-sm tabular-nums">
                                                {r.registeredOn}
                                            </td>

                                            <td className="px-4 py-4">
                                                {cancelled ? (
                                                    <div>
                                                        <Badge
                                                            variant="secondary"
                                                            className="border-0 bg-destructive/10 text-destructive"
                                                        >
                                                            Cancelled
                                                        </Badge>
                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                            by {r.cancelledBy === "ADMIN" ? "you" : "customer"}
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <Badge
                                                        variant="secondary"
                                                        className="border-0 bg-success-soft text-success"
                                                    >
                                                        Confirmed
                                                    </Badge>
                                                )}
                                            </td>

                                            <td className="px-4 py-4 text-right">
                                                {!cancelled && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="text-destructive hover:text-destructive"
                                                        disabled={pending}
                                                        onClick={() => cancel(r)}
                                                    >
                                                        {busyId === r.id ? "Cancelling…" : "Cancel registration"}
                                                    </Button>
                                                )}
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}