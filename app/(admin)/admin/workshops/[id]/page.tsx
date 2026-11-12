import { Suspense } from "react"
import { notFound } from "next/navigation"
import { WorkshopForm } from "@/components/admin/workshops/add-workshop-form"
import { getWorkshopForEdit } from "@/lib/workshops"

async function EditWorkshop({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const workshop = await getWorkshopForEdit(id)
    if (!workshop) notFound()
    return <WorkshopForm workshop={workshop} />
}

export default function EditWorkshopPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    return (
        <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
            <EditWorkshop params={params} />
        </Suspense>
    )
}