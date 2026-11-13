import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Card } from "@/components/ui/card"
import { categories } from "@/lib/data"
import PlaceholderArt from "../common/placeholder-art"
import { HoverLift, Reveal, Stagger, StaggerItem } from "../../common/motion"

export default function Categories() {
    return (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
            <Reveal>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Shop</p>
                <h2 className="mb-6 mt-1 font-heading text-3xl font-bold md:text-4xl">Shop by category</h2>
            </Reveal>

            <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {categories.map((c) => (
                    <StaggerItem key={c.id}>
                        <HoverLift>
                            <Link
                                href={`/shop?category=${c.slug}`}
                                className="group block rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
                            >
                                <Card className="gap-3 p-5 transition-colors group-hover:bg-accent">
                                    <PlaceholderArt className="h-28 rounded-lg [&_svg]:w-16" />
                                    <div className="flex items-center justify-between font-heading text-lg font-bold">
                                        {c.title}
                                        <ArrowRight
                                            className="size-5 text-primary transition-transform group-hover:translate-x-1"
                                            aria-hidden
                                        />
                                    </div>
                                </Card>
                            </Link>
                        </HoverLift>
                    </StaggerItem>
                ))}
            </Stagger>
        </section>
    )
}