import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatDates, formatDuration, formatRupees, formatTimes } from "@/lib/workshop-format"
import type { WorkshopView } from "@/lib/store-workshops"
import WorkshopCover from "./workshop-cover"

export function ModeChip({ mode }: { mode: WorkshopView["mode"] }) {
    return mode === "ONLINE" ? (
        <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">Online</span>
    ) : (
        <span className="rounded-full bg-warning-soft px-2.5 py-1 text-xs font-semibold text-warning">In person</span>
    )
}

export default function WorkshopCard({ w }: { w: WorkshopView }) {
    const href = `/workshops/${w.slug}`
    const duration = formatDuration(w.dates)
    const times = formatTimes(w.dates)
    const low = w.state === "open" && w.seatsLeft < 5

    return (
        <Card className="gap-3 p-4">
            <Link href={href} tabIndex={-1} aria-hidden className="block">
                <WorkshopCover url={w.coverUrl} title={w.title} className="aspect-[16/10] rounded-lg" />
            </Link>

            <div className="flex flex-wrap items-center gap-2">
                <ModeChip mode={w.mode} />
                {duration && (
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                        {duration}
                    </span>
                )}
            </div>

            <h2 className="font-heading text-xl font-bold">
                <Link href={href} className="hover:underline">
                    {w.title}
                </Link>
            </h2>

            <div className="text-sm">
                <p className="font-semibold">{formatDates(w.dates, w.datesNote)}</p>
                {times && <p className="text-muted-foreground">{times} IST</p>}
            </div>

            {low && <p className="text-xs font-semibold text-warning">Only {w.seatsLeft} seats left</p>}

            <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                <span className="font-heading text-xl font-bold">{formatRupees(w.price)}</span>
                {w.state === "open" ? (
                    <Button nativeButton={false} render={<Link href={href} />}>
                        Register
                    </Button>
                ) : (
                    <Button disabled>{w.state === "full" ? "Full" : "Closed"}</Button>
                )}
            </div>
        </Card>
    )
}