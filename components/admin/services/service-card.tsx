import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/format"
import type { Service } from "@/lib/data"

const modeLabel = {
    "in-person": "In person",
    online: "Online",
    both: "In person or online",
} as const

export default function ServiceCard({ service }: { service: Service }) {
    const meta = [
        modeLabel[service.mode],
        service.durationMinutes ? `${service.durationMinutes} min` : null,
    ]
        .filter(Boolean)
        .join(" · ")

    return (
        <Card className="gap-3 bg-background p-6">
            <h3 className="font-heading text-xl font-bold">{service.title}</h3>
            <p className="text-sm text-muted-foreground">{service.shortDescription}</p>
            <p className="text-xs text-muted-foreground">{meta}</p>
            <div className="mt-auto flex items-center justify-between pt-3">
                <span className="text-sm font-semibold">
                    {service.price ? formatPrice(service.price) : "₹[fee]"}
                </span>
                <Button
                    variant="outline"
                    nativeButton={false}
                    render={<Link href={`/sessions/${service.slug}`} />}
                >
                    Book
                </Button>
            </div>
        </Card>
    )
}