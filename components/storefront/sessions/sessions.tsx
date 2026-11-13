import Link from "next/link"
import { Button } from "@/components/ui/button"
import { getActiveServices } from "@/lib/services"
import { SessionCard } from "./session-card"
import { cancelNotice } from "@/lib/constants/bookings"
import { connection } from "next/server"
import { Reveal, StaggerList, StaggerListItem } from "../../common/motion"

export default async function Sessions() {
    await connection()
    const services = (await getActiveServices()).slice(0, 3) // three featured; "View all" shows the rest
    if (services.length === 0) return null

    return (
        <section id="sessions" className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="rounded-2xl border bg-secondary p-6 md:p-10">
                <Reveal className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Sessions</p>
                        <h2 className="mt-1 font-heading text-3xl font-bold md:text-4xl">Book a session</h2>
                        <p className="mt-1 text-muted-foreground">Pick a service, then a time that suits you.</p>
                    </div>
                    <Button variant="outline" nativeButton={false} render={<Link href="/sessions" />}>
                        View all sessions
                    </Button>
                </Reveal>

                <StaggerList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {services.map((s) => (
                        <StaggerListItem key={s.id}>
                            <SessionCard service={s} />
                        </StaggerListItem>
                    ))}
                </StaggerList>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
                Times are shown in India Standard Time. You can cancel a booking from{" "}
                <Link href="/bookings" className="font-semibold text-foreground underline underline-offset-4">
                    My bookings
                </Link>{" "}
                up to {cancelNotice()} before it starts.
            </p>
        </section>
    )
}