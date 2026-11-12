import type { Metadata } from "next"
import { Suspense } from "react"
import { getUpcomingWorkshops } from "@/lib/store-workshops"
import WorkshopCard from "@/components/workshops/workshop-card"

export const metadata: Metadata = { title: "Workshops" }

export default function WorkshopsPage() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <header className="mb-8">
                <h1 className="font-heading text-4xl font-bold tracking-tight">Workshops</h1>
                <p className="mt-2 text-muted-foreground">Courses and group events you can join.</p>
            </header>

            <Suspense fallback={<ListSkeleton />}>
                <WorkshopList />
            </Suspense>
        </div>
    )
}

async function WorkshopList() {
    const workshops = await getUpcomingWorkshops()

    if (!workshops.length) {
        return (
            <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
                No workshops are open right now. Please check back soon.
            </p>
        )
    }

    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workshops.map((w) => (
                <WorkshopCard key={w.id} w={w} />
            ))}
        </div>
    )
}

function ListSkeleton() {
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-96 animate-pulse rounded-xl bg-muted" />
            ))}
        </div>
    )
}