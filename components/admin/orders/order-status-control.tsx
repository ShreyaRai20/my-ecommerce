"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { updateOrderStatusAction } from "@/app/(admin)/admin/orders/actions"
import type { OrderStatus } from "@/lib/generated/prisma/client"

const OPTIONS: { value: OrderStatus; label: string }[] = [
    { value: "PENDING", label: "Pending" },
    { value: "CONFIRMED", label: "Confirmed" },
    { value: "SHIPPED", label: "Shipped" },
    { value: "DELIVERED", label: "Delivered" },
    { value: "CANCELLED", label: "Cancelled" },
]

export function OrderStatusControl({ id, current }: { id: string; current: OrderStatus }) {
    const router = useRouter()
    const [value, setValue] = useState<OrderStatus>(current)
    const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
    const [pending, startTransition] = useTransition()

    if (current === "CANCELLED") {
        return (
            <p className="text-sm text-muted-foreground">
                This order is cancelled. Cancelled orders can&apos;t be changed.
            </p>
        )
    }

    const save = () => {
        if (value === current) return
        if (
            value === "CANCELLED" &&
            !window.confirm("Cancel this order? Stock will be put back and this can't be undone.")
        ) {
            return
        }
        setMessage(null)
        startTransition(async () => {
            const res = await updateOrderStatusAction(id, value)
            if (res.ok) {
                setMessage({ ok: true, text: res.restocked ? "Order cancelled and stock restored." : "Status updated." })
                router.refresh()
            } else {
                setMessage({ ok: false, text: res.error })
            }
        })
    }

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
                <select
                    aria-label="Order status"
                    value={value}
                    onChange={(e) => setValue(e.target.value as OrderStatus)}
                    className="h-9 min-w-40 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                    {OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                </select>
                <Button onClick={save} disabled={pending || value === current}>
                    {pending ? "Saving…" : "Update status"}
                </Button>
            </div>
            {message && (
                <p role="status" className={message.ok ? "text-sm text-emerald-600" : "text-sm text-destructive"}>
                    {message.text}
                </p>
            )}
        </div>
    )
}