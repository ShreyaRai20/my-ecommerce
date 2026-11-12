
import Link from "next/link"
import { notFound } from "next/navigation"
import { CheckCircle2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { getWorkshopBySlug } from "@/lib/store-workshops"

export const instant = false

type Props = {
    params: Promise<{ slug: string }>
}

export default async function RegistrationSuccessPage({ params }: Props) {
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
