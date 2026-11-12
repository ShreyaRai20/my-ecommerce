import Image from "next/image"
import PlaceholderArt from "../storefront/common/placeholder-art"
import { cn } from "@/lib/utils"

// Shows the cover photo if there is one, otherwise the placeholder.
export default function WorkshopCover({
    url,
    title,
    className,
    priority = false,
}: {
    url: string | null
    title: string
    className?: string // set the shape here, e.g. "aspect-[16/10] rounded-lg"
    priority?: boolean
}) {
    return (
        <div className={cn("relative overflow-hidden bg-secondary", className)}>
            {url ? (
                <Image
                    src={url}
                    alt={title}
                    fill
                    priority={priority}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                />
            ) : (
                <PlaceholderArt className="size-full" />
            )}
        </div>
    )
}