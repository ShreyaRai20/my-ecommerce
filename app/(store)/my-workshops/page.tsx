import { Suspense } from "react"
import Image from "next/image"
import Link from "next/link"
import { auth } from "@clerk/nextjs/server"
import { GraduationCap } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CancelMyRegistrationButton } from "@/components/storefront/workshops/cancel-my-registration-button"
import { loadMyRegistrations, MyRegistration } from "@/lib/my-workshops"

export const metadata = {
    title: "My workshops",
}

function RegistrationCard({ reg }: { reg: MyRegistration }) {
    const cancelled = reg.status === "CANCELLED"

    return (
        <article className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row">
            <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-lg bg-secondary sm:w-40">
                {reg.coverUrl ? (
                    <Image src={reg.coverUrl} alt="" fill className="object-cover" sizes="160px" />
                ) : (
                    <div className="flex h-full items-center justify-center">
                        <GraduationCap className="h-8 w-8 text-muted-foreground/50" />
                    </div>
                )}
            </div>

            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-heading text-lg font-semibold">{reg.title}</h3>
                    <Badge
                        variant="secondary"
                        className={
                            cancelled
                                ? "border-0 bg-destructive/10 text-destructive"
                                : "border-0 bg-success-soft text-success"
                        }
                    >
                        {cancelled ? "Cancelled" : "Confirmed"}
                    </Badge>
                    <Badge variant="secondary" className="border-0">
                        {reg.format}
                    </Badge>
                </div>

                <p className="mt-1 text-sm font-medium">{reg.dates}</p>
                <p className="text-sm text-muted-foreground">{reg.time}</p>

                {reg.venue && (
                    <p className="mt-2 rounded-md bg-secondary/60 px-3 py-2 text-sm">
                        <span className="text-muted-foreground">
                            {reg.format === "Online" ? "Joining details: " : "Venue: "}
                        </span>
                        {reg.venue}
                    </p>
                )}

                <p className="mt-2 text-xs text-muted-foreground">
                    Registered on {reg.registeredOn}
                </p>
            </div>

            {reg.canCancel && (
                <div className="sm:self-start">
                    <CancelMyRegistrationButton id={reg.id} title={reg.title} />
                </div>
            )}
        </article>
    )
}

function Section({ title, items }: { title: string; items: MyRegistration[] }) {
    if (items.length === 0) return null
    return (
        <section className="space-y-3">
            <h2 className="font-heading text-xl font-semibold">
                {title} <span className="text-muted-foreground">({items.length})</span>
            </h2>
            <div className="space-y-3">
                {items.map((r) => (
                    <RegistrationCard key={r.id} reg={r} />
                ))}
            </div>
        </section>
    )
}

async function MyWorkshopsContent() {
    const { userId, redirectToSignIn } = await auth()
    if (!userId) return redirectToSignIn()

    const { total, upcoming, past, cancelled } = await loadMyRegistrations(userId)

    if (total === 0) {
        return (
            <div className="rounded-xl border border-border bg-card px-6 py-16 text-center">
                <GraduationCap className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />
                <p className="font-medium">You have not registered for any workshops yet</p>
                <p className="mt-1 text-sm text-muted-foreground">
                    Workshops you join will appear here.
                </p>
                <Button
                    className="mt-5"
                    nativeButton={false}
                    render={<Link href="/workshops" />}
                >
                    Browse workshops
                </Button>
            </div>
        )
    }

    return (
        <div className="space-y-10">
            <Section title="Upcoming" items={upcoming} />
            <Section title="Past" items={past} />
            <Section title="Cancelled" items={cancelled} />
        </div>
    )
}

export default function MyWorkshopsPage() {
    return (
        <main className="mx-auto w-full max-w-4xl px-5 py-10 md:px-8">
            <div className="mb-8">
                <h1 className="font-heading text-3xl font-semibold tracking-tight">
                    My workshops
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Workshops you have registered for
                </p>
            </div>

            <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}>
                <MyWorkshopsContent />
            </Suspense>
        </main>
    )
}