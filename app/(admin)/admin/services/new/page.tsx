import { Suspense } from "react"
import ServiceForm from "@/components/admin/services/service-form"

export default function NewServicePage() {
    return (
        <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
            <ServiceForm />
        </Suspense>
    )
}