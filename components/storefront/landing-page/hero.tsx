import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Stagger, StaggerItem } from "@/components/common/motion"
import { CosmicHero } from "./cosmic-hero"

const points = ["In person or online", "Live workshops", "Handpicked products"]

export default function Hero() {
    return (
        <CosmicHero>
            <Stagger onMount className="flex flex-col items-center gap-6">
                <StaggerItem>
                    <span className="inline-block rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                        Astrology · Tarot · Healing
                    </span>
                </StaggerItem>

                <StaggerItem>
                    <h1 className="font-heading text-5xl font-bold leading-[1.02] tracking-tight md:text-7xl lg:text-8xl">
                        Find clarity, one session at a time
                    </h1>
                </StaggerItem>

                <StaggerItem>
                    <p className="mx-auto max-w-xl text-lg leading-relaxed text-muted-foreground">
                        Book one-to-one sessions, join live workshops and shop rudraksh, crystals and oracle cards, all in one
                        place.
                    </p>
                </StaggerItem>

                <StaggerItem className="flex flex-wrap justify-center gap-3">
                    <Button size="lg" className="h-12 px-6" nativeButton={false} render={<Link href="/sessions" />}>
                        Book a session
                    </Button>
                    <Button
                        size="lg"
                        variant="outline"
                        className="h-12 px-6"
                        nativeButton={false}
                        render={<Link href="/workshops" />}
                    >
                        Explore workshops
                    </Button>
                </StaggerItem>

                <StaggerItem>
                    <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                        {points.map((p) => (
                            <li key={p} className="flex items-center gap-2">
                                <span className="size-2 rounded-full bg-primary" aria-hidden />
                                {p}
                            </li>
                        ))}
                    </ul>
                </StaggerItem>
            </Stagger>
        </CosmicHero>
    )
}