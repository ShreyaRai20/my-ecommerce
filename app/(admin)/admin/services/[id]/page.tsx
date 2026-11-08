import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound, redirect } from "next/navigation"
import ServiceForm from "@/components/admin/services/service-form"
import { getService } from "@/lib/services"
import { getIsAdmin } from "@/lib/auth"

export const metadata: Metadata = { title: "Edit session" }

type Params = Promise<{ id: string }>

export default function EditServicePage({ params }: { params: Params }) {
    return (
        <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
            <EditService params={params} />
        </Suspense>
    )
}

async function EditService({ params }: { params: Params }) {
    if (!(await getIsAdmin())) redirect("/")

    const { id } = await params
    const service = await getService(id)
    if (!service) notFound()

    return (
        <ServiceForm
            id={service.id}
            defaultValues={{
                title: service.title,
                slug: service.slug,
                shortDescription: service.shortDescription,
                description: service.description,
                mode: service.mode,
                active: service.active,
                options: service.options.map((o) => ({
                    durationMinutes: o.durationMinutes,
                    price: o.price != null ? o.price / 100 : undefined, // paise -> rupees for the form
                })),
            }}
        />
    )
}