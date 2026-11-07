import Link from "next/link"
import { Button } from "@/components/ui/button"
import PlaceholderArt from "../common/placeholder-art"

export default function Hero() {
    return (
        <section className="mx-auto flex max-w-7xl flex-wrap items-center gap-10 px-4 py-12 sm:px-6 md:py-20">
            <div className="flex min-w-[280px] flex-1 basis-[420px] flex-col gap-5">
                <span className="w-fit rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                    Astrology, tarot &amp; healing
                </span>
                <h1 className="font-heading text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl">
                    Healing, therapy and conscious transformation
                </h1>
                <p className="max-w-md text-lg text-muted-foreground">
                    Book a session with Dr. Geetanjali Saxena in person or online, or shop
                    rudraksh, crystals and oracle cards for your own practice.
                </p>
                <div className="flex flex-wrap gap-3">
                    <Button size="lg" nativeButton={false} render={<Link href="/sessions" />}>
                        Book a session
                    </Button>
                    <Button size="lg" variant="outline" nativeButton={false} render={<Link href="/shop" />}>
                        Shop products
                    </Button>
                </div>
            </div>

            <div className="flex-1 basis-[360px]">
                <PlaceholderArt className="aspect-square rounded-3xl" />
            </div>
        </section>
    )
}