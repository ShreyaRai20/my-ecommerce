import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Reveal } from "../../common/motion"

export default function SectionHeading({
    kicker,
    title,
    description,
    href,
    linkLabel,
}: {
    kicker: string
    title: string
    description?: string
    href?: string
    linkLabel?: string
}) {
    return (
        <Reveal className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">{kicker}</p>
                <h2 className="mt-1 font-heading text-3xl font-bold md:text-4xl">{title}</h2>
                {description && <p className="mt-1 text-muted-foreground">{description}</p>}
            </div>
            {href && linkLabel && (
                <Button variant="outline" nativeButton={false} render={<Link href={href} />}>
                    {linkLabel}
                </Button>
            )}
        </Reveal>
    )
}