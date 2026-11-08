import Link from "next/link"
import { Card } from "@/components/ui/card"
import { formatPrice } from "@/lib/format"
import { formatDuration, MODE_LABEL } from "@/lib/service-format"
import type { ServiceWithOptions } from "@/lib/services"

type Option = ServiceWithOptions["options"][number]

// One fee: "₹1,500". Different fees, or some without a fee: "From ₹1,500". None: "Contact for fee".
function feeText(options: Option[]) {
    const prices = options.map((o) => o.price).filter((p): p is number => p != null)
    if (prices.length === 0) return "Contact for fee"
    const varies = prices.length !== options.length || new Set(prices).size > 1
    return `${varies ? "From " : ""}${formatPrice(Math.min(...prices) / 100)}`
}

export function SessionCard({ service: s }: { service: ServiceWithOptions }) {
    return (
        <Link
            href={`/sessions/${s.slug}`}
            className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-ring"
        >
            <Card className="h-full gap-3 p-5 transition-colors group-hover:border-primary/50 group-hover:bg-accent/40">
                <h3 className="font-heading text-xl font-bold group-hover:text-primary">{s.title}</h3>
                <p className="flex-1 text-sm text-muted-foreground">{s.shortDescription}</p>

                <div className="flex flex-wrap gap-2 text-xs font-medium">
                    {s.options.length > 0 && (
                        <span className="rounded-full bg-accent px-2.5 py-1 text-primary">
                            {s.options.map((o) => formatDuration(o.durationMinutes)).join(" · ")}
                        </span>
                    )}
                    <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
                        {MODE_LABEL[s.mode]}
                    </span>
                </div>

                <div className="flex items-center justify-between border-t pt-3">
                    <span className="font-heading text-lg font-bold">{feeText(s.options)}</span>
                    <span className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground">
                        Book
                    </span>
                </div>
            </Card>
        </Link>
    )
}