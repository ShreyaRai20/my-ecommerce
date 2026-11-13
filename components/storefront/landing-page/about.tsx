import Link from "next/link"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import PlaceholderArt from "../common/placeholder-art"
import { Reveal } from "@/components/common/motion"
import { siteConfig } from "@/lib/site"

export default function About() {
    return (
        <section id="about" className="mx-auto flex max-w-7xl flex-wrap items-center gap-10 px-4 sm:px-6 md:gap-14">
            <Reveal className="flex-1 basis-[320px]">
                {/* Swap for a real photo later */}
                <PlaceholderArt className="aspect-[4/5] rounded-3xl" />
            </Reveal>

            <Reveal delay={0.1} className="flex flex-[1.2_1_380px] flex-col gap-5">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">About</p>
                <h2 className="font-heading text-3xl font-bold md:text-4xl">Meet {siteConfig.practitioner}</h2>
                <p className="leading-relaxed text-muted-foreground">{siteConfig.aboutText}</p>

                <ul className="flex flex-col gap-3">
                    {siteConfig.credentials.map((c) => (
                        <li key={c} className="flex items-center gap-3 text-sm">
                            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <Check className="size-3.5" aria-hidden />
                            </span>
                            {c}
                        </li>
                    ))}
                </ul>

                <div className="flex flex-wrap gap-3">
                    <Button nativeButton={false} render={<Link href="/about" />}>
                        Read my story
                    </Button>
                    <Button variant="outline" nativeButton={false} render={<Link href="/sessions" />}>
                        Book a session
                    </Button>
                </div>
            </Reveal>
        </section>
    )
}