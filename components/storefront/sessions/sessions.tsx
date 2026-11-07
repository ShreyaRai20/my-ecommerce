import Link from "next/link"
import { Button } from "@/components/ui/button"
import { services } from "@/lib/data"
import ServiceCard from "./service-card"

export default function Sessions() {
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

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {services.map((s) => (
                        <ServiceCard key={s.id} service={s} />
                    ))}
                </div>
            </div>
        </section>
    )
}