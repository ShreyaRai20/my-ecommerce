import { Suspense } from "react"
import { WorkshopForm } from "@/components/admin/workshops/add-workshop-form"

export default function NewWorkshopPage() {
    return (
        <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
            <WorkshopForm />
        </Suspense>
    )
}