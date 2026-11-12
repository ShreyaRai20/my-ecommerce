import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ModeChip } from "@/components/workshops/workshop-card"
import WorkshopCover from "@/components/workshops/workshop-cover"
import { getWorkshopBySlug } from "@/lib/store-workshops"
import {
    formatDates, formatDuration, formatFullDay, formatRupees, formatTimeRange,
} from "@/lib/workshop-format"

export const metadata: Metadata = { title: "Workshop" }

type Params = Promise<{ slug: string }>

export default function WorkshopPage({ params }: { params: Params }) {
    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
                <WorkshopDetail params={params} />
            </Suspense>
        </div>
    )
}

async function WorkshopDetail({ params }: { params: Params }) {
    const { slug } = await params
    const w = await getWorkshopBySlug(slug)
    if (!w) notFound()

    const duration = formatDuration(w.dates)
    const low = w.state === "open" && w.seatsLeft < 5
    const format = w.mode === "ONLINE" ? "Online" : "In person"

    return (
        <div className="flex flex-wrap items-start gap-10">
            {/* Left: details */}
            <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-6">
                <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
                    <Link href="/workshops" className="hover:text-foreground">Workshops</Link> / {w.title}
                </nav>

                <WorkshopCover url={w.coverUrl} title={w.title} priority className="aspect-[16/9] rounded-2xl" />

                <div>
                    <h1 className="font-heading text-4xl font-bold tracking-tight md:text-5xl">{w.title}</h1>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                        <ModeChip mode={w.mode} />
                        {duration && (
                            <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                                {duration}
                            </span>
                        )}
                    </div>
                </div>

                {w.description && (
                    <p className="whitespace-pre-line text-base leading-7 text-muted-foreground">{w.description}</p>
                )}

                <Card className="gap-1 p-6">
                    <h2 className="mb-2 font-heading text-xl font-bold">Schedule</h2>
                    {w.dates.length ? (
                        w.dates.map((d, i) => (
                            <div key={d.id} className="flex flex-wrap justify-between gap-2 border-t py-3 text-sm">
                                <span className="font-semibold">Day {i + 1}</span>
                                <span>
                                    {formatFullDay(d.startsAt)} · {formatTimeRange(d)} IST
                                </span>
                            </div>
                        ))
                    ) : (
                        <p className="border-t pt-3 text-sm">{w.datesNote || "Dates to be announced"}</p>
                    )}
                </Card>

                <Card className="gap-3 p-6">
                    <h2 className="font-heading text-xl font-bold">Details</h2>
                    <dl className="grid gap-4 text-sm sm:grid-cols-2">
                        <div>
                            <dt className="text-muted-foreground">Format</dt>
                            <dd className="font-semibold">{format}</dd>
                        </div>
                        <div>
                            <dt className="text-muted-foreground">Seats</dt>
                            <dd className="font-semibold">{w.seats}</dd>
                        </div>
                        {w.details.map((d) => (
                            <div key={d.id}>
                                <dt className="text-muted-foreground">{d.label}</dt>
                                <dd className="font-semibold">{d.value}</dd>
                            </div>
                        ))}
                        {w.location && (
                            <div className="sm:col-span-2">
                                <dt className="text-muted-foreground">{w.mode === "ONLINE" ? "Joining details" : "Venue"}</dt>
                                <dd className="font-semibold">{w.location}</dd>
                            </div>
                        )}
                    </dl>
                </Card>
            </div>

            {/* Right: price and register */}
            <Card className="flex min-w-0 max-w-md flex-[1_1_340px] gap-4 p-6 lg:sticky lg:top-24">
                <p className="font-heading text-4xl font-bold">{formatRupees(w.price)}</p>

                <dl className="flex flex-col gap-3 text-sm">
                    <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Dates</dt>
                        <dd className="text-right font-semibold">{formatDates(w.dates, w.datesNote)}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Format</dt>
                        <dd className="font-semibold">{format}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                        <dt className="text-muted-foreground">Seats</dt>
                        <dd className={low ? "font-semibold text-warning" : "font-semibold"}>
                            {w.seatsLeft === 0 ? "Full" : low ? `Only ${w.seatsLeft} left` : `${w.seatsLeft} of ${w.seats} left`}
                        </dd>
                    </div>
                </dl>

                {w.state === "open" ? (
                    <>
                        <Button size="lg" nativeButton={false} render={<Link href={`/workshops/${w.slug}/register`} />}>
                            Register now
                        </Button>
                        <p className="text-center text-xs text-muted-foreground">You pay on the next step.</p>
                    </>
                ) : (
                    <Button size="lg" disabled>
                        {w.state === "full" ? "Workshop is full" : "Registration closed"}
                    </Button>
                )}
            </Card>
        </div>
    )
}