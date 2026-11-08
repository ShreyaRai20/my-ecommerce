import Link from "next/link"
import { Button } from "@/components/ui/button"
import { getActiveServices } from "@/lib/services"
import { SessionCard } from "./session-card"
import { cancelNotice } from "@/lib/constants/bookings"
import { connection } from "next/server"

export default async function Sessions() {
    await connection()
    const services = (await getActiveServices()).slice(0, 6)
    if (services.length === 0) return null

    return (
        <section id="sessions" className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="rounded-2xl border bg-secondary p-6 md:p-10">
                <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h2 className="font-heading text-3xl font-bold">Book a session</h2>
                        <p className="mt-1 text-muted-foreground">
                            In person or online. Pick a session to get started.
                        </p>
                    </div>
                    <Button variant="outline" nativeButton={false} render={<Link href="/sessions" />}>
                        View all sessions
                    </Button>
                </div>

                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {services.map((s) => (
                        <li key={s.id}>
                            <SessionCard service={s} />
                        </li>
                    ))}
                </ul>
            </div>
            <p className="text-sm text-muted-foreground">
                Times are shown in India Standard Time. You can cancel a booking from{" "}
                <Link href="/bookings" className="font-semibold text-foreground underline underline-offset-4">
                    My bookings
                </Link>{" "}
                up to {cancelNotice()} before it starts.
            </p>
        </section>
    )
}