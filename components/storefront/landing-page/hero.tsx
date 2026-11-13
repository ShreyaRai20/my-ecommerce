import Link from "next/link"
import { Button } from "@/components/ui/button"
import { EclipseArt } from "./eclipse-art"
import { Stagger, StaggerItem } from "../../common/motion"

const points = ["In person or online", "Live workshops", "Handpicked products"]

export default function Hero() {
    return (
        <section className="mx-auto flex max-w-7xl flex-wrap items-center gap-10 px-4 py-12 sm:px-6 md:py-20">
            <Stagger onMount className="flex min-w-[280px] flex-1 basis-[420px] flex-col gap-6">
                <StaggerItem>
                    <span className="inline-block rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                        Astrology · Tarot · Healing
                    </span>
                </StaggerItem>

                <StaggerItem>
                    <h1 className="font-heading text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl lg:text-7xl">
                        Find clarity, one session at a time
                    </h1>
                </StaggerItem>

                <StaggerItem>
                    <p className="max-w-lg text-lg leading-relaxed text-muted-foreground">
                        Book one-to-one sessions, join live workshops and shop rudraksh, crystals and oracle cards, all in one
                        place.
                    </p>
                </StaggerItem>

                <StaggerItem className="flex flex-wrap gap-3">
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
                    <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                        {points.map((p) => (
                            <li key={p} className="flex items-center gap-2">
                                <span className="size-2 rounded-full bg-primary" aria-hidden />
                                {p}
                            </li>
                        ))}
                    </ul>
                </StaggerItem>
            </Stagger>

            <div className="flex flex-1 basis-[360px] justify-center">
                <EclipseArt />
            </div>
        </section>
    )
}