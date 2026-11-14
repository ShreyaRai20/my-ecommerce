import Link from "next/link"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { siteConfig } from "@/lib/site"

export function PageContainer({
    children,
    className = "",
}: {
    children: ReactNode
    className?: string
}) {
    return (
        <div className={`mx-auto w-full max-w-6xl px-5 md:px-8 ${className}`}>
            {children}
        </div>
    )
}

export function PageHeader({
    eyebrow,
    title,
    description,
}: {
    eyebrow: string
    title: string
    description?: string
}) {
    return (
        <header className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                {eyebrow}
            </p>
            <h1 className="mt-3 font-heading text-4xl font-semibold tracking-tight md:text-5xl">
                {title}
            </h1>
            {description && (
                <p className="mt-4 text-base leading-7 text-muted-foreground md:text-lg">
                    {description}
                </p>
            )}
        </header>
    )
}

export type LegalSection = {
    id: string
    title: string
    body: ReactNode
}

// Used by Shipping, Returns, Terms and Privacy.
export function LegalPage({
    eyebrow,
    title,
    intro,
    sections,
}: {
    eyebrow: string
    title: string
    intro: string
    sections: LegalSection[]
}) {
    return (
        <PageContainer className="py-12 md:py-16">
            <PageHeader eyebrow={eyebrow} title={title} description={intro} />
            <p className="mt-3 text-xs text-muted-foreground">
                Last updated {siteConfig.legalUpdated}
            </p>

            <div className="mt-12 grid gap-10 lg:grid-cols-[220px_1fr]">
                {/* Contents */}
                <nav aria-label="On this page" className="hidden lg:block">
                    <div className="sticky top-24 space-y-1 border-l border-border">
                        {sections.map((s) => (
                            <a
                                key={s.id}
                                href={`#${s.id}`}
                                className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
                            >
                                {s.title}
                            </a>
                        ))}
                    </div>
                </nav>

                {/* Content */}
                <div className="max-w-3xl space-y-10">
                    {sections.map((s) => (
                        <section key={s.id} id={s.id} className="scroll-mt-24">
                            <h2 className="font-heading text-2xl font-semibold">
                                {s.title}
                            </h2>
                            <div className="mt-3 space-y-3 text-sm leading-7 text-muted-foreground [&_a]:text-primary [&_a]:underline-offset-4 hover:[&_a]:underline [&_li]:pl-1 [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
                                {s.body}
                            </div>
                        </section>
                    ))}

                    <div className="rounded-xl border border-border bg-card p-6">
                        <p className="font-heading text-lg font-semibold">
                            Still have a question?
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            We are happy to help. Send us a message and we will reply
                            within one or two working days.
                        </p>
                        <Button
                            className="mt-4"
                            nativeButton={false}
                            render={<Link href="/contact" />}
                        >
                            Contact us
                        </Button>
                    </div>
                </div>
            </div>
        </PageContainer>
    )
}