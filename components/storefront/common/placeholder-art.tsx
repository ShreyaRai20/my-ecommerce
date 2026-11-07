import { cn } from "@/lib/utils"

// Temporary picture: a ring of beads. Swap for real photos later.
export default function PlaceholderArt({ className }: { className?: string }) {
    const beads = Array.from({ length: 12 }, (_, i) => {
        const a = (2 * Math.PI * i) / 12
        return { x: 100 + 58 * Math.cos(a), y: 100 + 58 * Math.sin(a) }
    })
    return (
        <div
            className={cn("flex items-center justify-center bg-secondary text-primary", className)}
            aria-hidden
        >
            <svg viewBox="0 0 200 200" className="w-1/2">
                {beads.map((b, i) => (
                    <circle key={i} cx={b.x} cy={b.y} r="9" fill="currentColor" fillOpacity=".85" />
                ))}
                <circle cx="100" cy="176" r="12" fill="currentColor" />
            </svg>
        </div>
    )
}