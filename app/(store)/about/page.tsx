import Link from "next/link"
import {
    CalendarDays,
    Compass,
    GraduationCap,
    Heart,
    Moon,
    ShoppingBag,
    Sparkles,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { siteConfig } from "@/lib/site"
import { PageContainer, PageHeader } from "@/components/storefront/page-shell"

export const metadata = {
    title: "About",
    description: siteConfig.about.intro,
}

const offerings = [
    {
        icon: CalendarDays,
        title: "One-to-one sessions",
        text: "Astrology, tarot and healing sessions in person or online, matched to your question.",
        href: "/sessions",
        cta: "Book a session",
    },
    {
        icon: GraduationCap,
        title: "Workshops",
        text: "Small group courses to learn the practices yourself, at a pace that suits you.",
        href: "/workshops",
        cta: "See workshops",
    },
    {
        icon: ShoppingBag,
        title: "The shop",
        text: "Rudraksha, crystals and oracle cards, selected for quality and meaning.",
        href: "/shop",
        cta: "Browse the shop",
    },
]

const approach = [
    {
        icon: Heart,
        title: "We listen first",
        text: "Every session begins with your question, not a script. Clarity on what you are asking shapes everything that follows.",
    },
    {
        icon: Compass,
        title: "We read with care",
        text: "Charts, cards and energy work are tools for reflection. We explain what we see in plain language and never in fear.",
    },
    {
        icon: Sparkles,
        title: "We guide, you decide",
        text: "You leave with insight and practical next steps. The choices always stay yours.",
    },
]

export default function AboutPage() {
    const { about, practitioner, role, credentials, aboutText } = siteConfig

    return (
        <>
            {/* Hero */}
            <section className="border-b border-border bg-secondary/40">
                <PageContainer className="py-16 md:py-24">
                    <PageHeader
                        eyebrow="About"
                        title="Guidance for the questions that matter"
                        description={about.intro}
                    />
                    <div className="mt-8 flex flex-wrap gap-3">
                        <Button nativeButton={false} render={<Link href="/sessions" />}>
                            Book a session
                        </Button>
                        <Button
                            variant="outline"
                            nativeButton={false}
                            render={<Link href="/contact" />}
                        >
                            Get in touch
                        </Button>
                    </div>
                </PageContainer>
            </section>

            {/* Story */}
            <PageContainer className="py-16 md:py-20">
                <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
                    <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-3xl bg-secondary">
                        {/* Replace this block with a photo: <Image src="/about.jpg" alt="" fill className="object-cover" /> */}
                        <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
                            <Moon className="h-16 w-16 text-primary" strokeWidth={1.25} />
                            <p className="font-heading text-xl font-semibold">{practitioner}</p>
                            <p className="text-sm text-muted-foreground">{role}</p>
                        </div>
                    </div>

                    <div>
                        <h2 className="font-heading text-3xl font-semibold tracking-tight">
                            Our story
                        </h2>
                        <div className="mt-4 space-y-4 text-base leading-7 text-muted-foreground">
                            {[aboutText, ...about.story].map((p) => (
                                <p key={p}>{p}</p>
                            ))}
                        </div>

                        <ul className="mt-6 flex flex-wrap gap-2">
                            {credentials.map((c) => (
                                <li
                                    key={c}
                                    className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium"
                                >
                                    {c}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </PageContainer>

            {/* Stats */}
            <section className="border-y border-border bg-card">
                <PageContainer className="grid grid-cols-2 gap-6 py-10 md:grid-cols-4">
                    {about.stats.map((s) => (
                        <div key={s.label} className="text-center">
                            <p className="font-heading text-3xl font-semibold text-primary md:text-4xl">
                                {s.value}
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
                        </div>
                    ))}
                </PageContainer>
            </section>

            {/* Offerings */}
            <PageContainer className="py-16 md:py-20">
                <h2 className="font-heading text-3xl font-semibold tracking-tight">
                    What we offer
                </h2>
                <div className="mt-8 grid gap-5 md:grid-cols-3">
                    {offerings.map(({ icon: Icon, title, text, href, cta }) => (
                        <div
                            key={title}
                            className="flex flex-col rounded-2xl border border-border bg-card p-6"
                        >
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
                                <Icon className="h-5 w-5" />
                            </div>
                            <h3 className="mt-4 font-heading text-lg font-semibold">{title}</h3>
                            <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                                {text}
                            </p>
                            <Link
                                href={href}
                                className="mt-5 text-sm font-medium text-primary hover:underline"
                            >
                                {cta} →
                            </Link>
                        </div>
                    ))}
                </div>
            </PageContainer>

            {/* Approach */}
            <section className="bg-secondary/40">
                <PageContainer className="py-16 md:py-20">
                    <h2 className="font-heading text-3xl font-semibold tracking-tight">
                        How we work
                    </h2>
                    <div className="mt-8 grid gap-8 md:grid-cols-3">
                        {approach.map(({ icon: Icon, title, text }, i) => (
                            <div key={title}>
                                <div className="flex items-center gap-3">
                                    <span className="font-heading text-sm font-semibold text-primary">
                                        0{i + 1}
                                    </span>
                                    <Icon className="h-5 w-5 text-primary" />
                                </div>
                                <h3 className="mt-3 font-heading text-lg font-semibold">
                                    {title}
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                    {text}
                                </p>
                            </div>
                        ))}
                    </div>

                    <p className="mt-10 max-w-3xl border-l-2 border-primary pl-4 text-sm leading-6 text-muted-foreground">
                        Astrology, tarot and healing are offered for guidance and
                        reflection. They are not a substitute for medical, legal,
                        financial or mental health advice.
                    </p>
                </PageContainer>
            </section>

            {/* CTA */}
            <PageContainer className="py-16 md:py-20">
                <div className="rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground md:px-12">
                    <h2 className="font-heading text-3xl font-semibold tracking-tight">
                        Ready when you are
                    </h2>
                    <p className="mx-auto mt-3 max-w-xl text-sm leading-6 opacity-90 md:text-base">
                        Pick a time that suits you and bring your question. We will take it
                        from there.
                    </p>
                    <Button
                        variant="secondary"
                        className="mt-6"
                        nativeButton={false}
                        render={<Link href="/sessions" />}
                    >
                        Book a session
                    </Button>
                </div>
            </PageContainer>
        </>
    )
}