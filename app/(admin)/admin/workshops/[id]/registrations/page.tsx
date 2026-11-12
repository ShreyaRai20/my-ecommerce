import { Suspense } from "react"
import { notFound } from "next/navigation"
import { connection } from "next/server"
import { Users } from "lucide-react"

import { prisma } from "@/lib/prisma"
import { Card } from "@/components/ui/card"
import { CancelRegistrationButton } from "@/components/admin/workshops/cancel-registration-button"

export const metadata = {
    title: "Registrations | Admin",
}

type Props = {
    params: Promise<{ id: string }>
}

export default function WorkshopRegistrationsPage({
    params,
}: Props) {
    return (
        <div className="min-h-screen bg-background">
            <main className="mx-auto w-full max-w-[1440px] px-5 py-8 md:px-8 lg:px-10">
                <Suspense fallback={<RegistrationsLoading />}>
                    <RegistrationsContent params={params} />
                </Suspense>
            </main>
        </div>
    )
}

async function RegistrationsContent({ params }: Props) {
    // Prevent prerendering of runtime database data.
    await connection()

    const { id } = await params

    const workshop = await prisma.workshop.findUnique({
        where: { id },
        include: {
            registrations: {
                orderBy: {
                    createdAt: "desc",
                },
            },
        },
    })

    if (!workshop) notFound()

    const registrations = workshop.registrations

    const confirmed = registrations.filter(
        (registration) => registration.status === "CONFIRMED"
    )

    return (
        <div className="space-y-8">
            <div>
                <p className="text-sm text-muted-foreground">
                    Workshops / {workshop.title}
                </p>

                <h1 className="mt-2 font-heading text-3xl font-bold">
                    Registrations
                </h1>

                <p className="mt-2 text-muted-foreground">
                    View and manage people registered for this workshop.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <Card className="gap-2 p-5">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="size-4" />
                        Total registrations
                    </div>

                    <p className="text-3xl font-bold">
                        {registrations.length}
                    </p>
                </Card>

                <Card className="gap-2 p-5">
                    <p className="text-sm text-muted-foreground">
                        Confirmed registrations
                    </p>

                    <p className="text-3xl font-bold">
                        {confirmed.length}
                    </p>
                </Card>

                <Card className="gap-2 p-5">
                    <p className="text-sm text-muted-foreground">
                        Available seats
                    </p>

                    <p className="text-3xl font-bold">
                        {Math.max(0, workshop.seats - confirmed.length)}
                    </p>
                </Card>
            </div>

            <Card className="gap-0 overflow-hidden">
                <div className="border-b p-5">
                    <h2 className="font-heading text-xl font-bold">
                        Registered attendees
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        {workshop.title}
                    </p>
                </div>

                {registrations.length === 0 ? (
                    <div className="p-10 text-center">
                        <Users className="mx-auto size-10 text-muted-foreground" />

                        <p className="mt-3 font-semibold">
                            No registrations yet
                        </p>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Registered attendees will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 text-left">
                                <tr>
                                    <th className="px-5 py-4 font-semibold">
                                        Attendee
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Phone
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Message
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Registered on
                                    </th>
                                    <th className="px-5 py-4 font-semibold">
                                        Status
                                    </th>
                                    <th className="px-5 py-4 font-semibold" />
                                </tr>
                            </thead>

                            <tbody>
                                {registrations.map((registration) => (
                                    <tr
                                        key={registration.id}
                                        className="border-t"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-semibold">
                                                {registration.name}
                                            </p>

                                            <p className="text-xs text-muted-foreground">
                                                {registration.email}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 whitespace-nowrap">
                                            {registration.phone}
                                        </td>

                                        <td className="max-w-xs px-5 py-4">
                                            <p className="line-clamp-2 text-muted-foreground">
                                                {registration.message || "—"}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 whitespace-nowrap">
                                            {new Date(
                                                registration.createdAt
                                            ).toLocaleDateString("en-IN", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                                timeZone: "Asia/Kolkata",
                                            })}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={
                                                    registration.status === "CONFIRMED"
                                                        ? "rounded-full bg-green-500/10 px-2.5 py-1 text-xs font-semibold text-green-700 dark:text-green-400"
                                                        : "rounded-full bg-muted px-2.5 py-1 text-xs font-semibold"
                                                }
                                            >
                                                {registration.status === "CONFIRMED"
                                                    ? "Confirmed"
                                                    : "Cancelled"}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            {registration.status === "CONFIRMED" && (
                                                <CancelRegistrationButton
                                                    id={registration.id}
                                                    name={registration.name}
                                                />
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>
        </div>
    )
}

function RegistrationsLoading() {
    return (
        <div className="space-y-8">
            <div className="space-y-3">
                <div className="h-4 w-40 animate-pulse rounded bg-muted" />
                <div className="h-9 w-64 animate-pulse rounded bg-muted" />
                <div className="h-4 w-80 animate-pulse rounded bg-muted" />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                {[1, 2, 3].map((item) => (
                    <Card key={item} className="h-28 animate-pulse bg-muted/50" />
                ))}
            </div>

            <Card className="h-72 animate-pulse bg-muted/50" />
        </div>
    )
}