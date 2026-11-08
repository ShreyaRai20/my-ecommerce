import { Check, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { OrderStatus } from "@/lib/generated/prisma/client"

const STEPS = [
    { status: "PENDING", label: "Order received", hint: "We've got your order." },
    { status: "CONFIRMED", label: "Confirmed", hint: "We've confirmed your order and are preparing it." },
    { status: "SHIPPED", label: "Shipped", hint: "Your order is on its way." },
    { status: "DELIVERED", label: "Delivered", hint: "Your order has arrived." },
] as const

export function OrderTimeline({ status }: { status: OrderStatus }) {
    if (status === "CANCELLED") {
        return (
            <div className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4">
                <X className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
                <div>
                    <p className="font-semibold text-destructive">Order cancelled</p>
                    <p className="text-sm text-muted-foreground">
                        This order was cancelled. Contact us if you have any questions.
                    </p>
                </div>
            </div>
        )
    }

    const current = STEPS.findIndex((s) => s.status === status)

    return (
        <ol aria-label="Order progress" className="flex flex-col">
            {STEPS.map((step, i) => {
                const done = i < current || status === "DELIVERED"
                const active = i === current && status !== "DELIVERED"
                const last = i === STEPS.length - 1

                return (
                    <li
                        key={step.status}
                        aria-current={active ? "step" : undefined}
                        className="relative flex gap-4 pb-6 last:pb-0"
                    >
                        {!last && (
                            <span
                                aria-hidden
                                className={cn(
                                    "absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5",
                                    i < current ? "bg-primary" : "bg-border",
                                )}
                            />
                        )}
                        <span
                            className={cn(
                                "z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 text-xs font-semibold",
                                done && "border-primary bg-primary text-primary-foreground",
                                active && "border-primary bg-accent text-primary",
                                !done && !active && "border-border bg-card text-muted-foreground",
                            )}
                        >
                            {done ? <Check className="size-4" aria-hidden /> : i + 1}
                        </span>
                        <div className="pt-1">
                            <p className={cn("font-medium", !done && !active && "text-muted-foreground")}>
                                {step.label}
                            </p>
                            {(done || active) && (
                                <p className="text-sm text-muted-foreground">{step.hint}</p>
                            )}
                        </div>
                    </li>
                )
            })}
        </ol>
    )
}