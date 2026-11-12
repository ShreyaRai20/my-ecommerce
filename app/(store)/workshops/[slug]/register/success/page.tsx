
import { Suspense } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { CheckCircle2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { getWorkshopBySlug } from "@/lib/store-workshops"

type Props = {
    params: Promise<{ slug: string }>
}

export default function RegistrationSuccessPage({ params }: Props) {
    return (
        <Suspense fallback={<RegistrationSuccessLoading />}>
            <RegistrationSuccessContent params={params} />
        </Suspense>
    )
}

async function RegistrationSuccessContent({ params }: Props) {
    const { slug } = await params

    const workshop = await getWorkshopBySlug(slug)

    if (!workshop) notFound()

    return (
        <div className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center px-4 py-12">
            <Card className="w-full items-center gap-5 p-8 text-center sm:p-12">
                <CheckCircle2 className="size-16 text-green-600" />

                <div>
                    <h1 className="font-heading text-3xl font-bold">
                        You&apos;re registered!
                    </h1>

                    <p className="mt-3 text-muted-foreground">
                        Your registration for{" "}
                        <span className="font-semibold text-foreground">
                            {workshop.title}
                        </span>{" "}
                        has been received successfully.
                    </p>
                </div>

                <div className="w-full rounded-xl bg-muted p-4">
                    <p className="text-sm text-muted-foreground">
                        Workshop
                    </p>

                    <p className="mt-1 font-semibold">
                        {workshop.title}
                    </p>
                </div>

                <p className="text-sm text-muted-foreground">
                    Thank you for registering. We look forward to seeing you!
                </p>

                <Button
                    nativeButton={false}
                    render={<Link href="/workshops" />}
                    className="w-full"
                >
                    Explore more workshops
                </Button>
            </Card>
        </div>
    )
}

function RegistrationSuccessLoading() {
    return (
        <div className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center px-4 py-12">
            <Card className="w-full items-center gap-5 p-8 text-center sm:p-12">
                <div className="size-16 animate-pulse rounded-full bg-muted" />

                <div className="w-full space-y-3">
                    <div className="mx-auto h-8 w-56 animate-pulse rounded bg-muted" />
                    <div className="mx-auto h-4 w-72 animate-pulse rounded bg-muted" />
                </div>

                <div className="h-20 w-full animate-pulse rounded-xl bg-muted" />

                <div className="h-10 w-full animate-pulse rounded-md bg-muted" />
            </Card>
        </div>
    )
}
