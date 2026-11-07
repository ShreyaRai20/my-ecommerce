import Link from "next/link"
import { Moon } from "lucide-react"

const columns = [
    {
        title: "Explore",
        links: [
            { href: "/sessions", label: "Sessions" },
            { href: "/shop", label: "Shop" },
            { href: "/workshops", label: "Workshops" },
            { href: "/about", label: "About" },
        ],
    },
    {
        title: "Help",
        links: [
            { href: "/contact", label: "Contact" },
            { href: "/shipping", label: "Shipping" },
            { href: "/returns", label: "Returns" },
        ],
    },
    {
        title: "Legal",
        links: [
            { href: "/terms", label: "Terms" },
            { href: "/privacy", label: "Privacy" },
        ],
    },
]

export default function Footer() {
    return (
        <footer className="mt-8 border-t bg-card">
            <div className="mx-auto flex max-w-7xl flex-wrap gap-10 px-4 py-12 sm:px-6">
                <div className="min-w-[240px] flex-1 basis-[280px]">
                    <Link href="/" className="flex items-center gap-2 font-heading text-xl font-bold">
                        <Moon className="size-6 fill-primary text-primary" aria-hidden />
                        Dr. Geetanjali Saxena
                    </Link>
                    <p className="mt-3 max-w-xs text-sm text-muted-foreground">
                        Astrology, tarot and healing sessions, plus rudraksh, crystals and oracle cards.
                    </p>
                </div>

                {columns.map((col) => (
                    <nav key={col.title} aria-label={col.title} className="min-w-[120px]">
                        <h2 className="mb-3 text-sm font-semibold">{col.title}</h2>
                        <ul className="flex flex-col">
                            {col.links.map((l) => (
                                <li key={l.href}>
                                    <Link
                                        href={l.href}
                                        className="inline-block py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                                    >
                                        {l.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                ))}
            </div>

            <div className="border-t">
                <p className="mx-auto max-w-7xl px-4 py-5 text-sm text-muted-foreground sm:px-6">
                    © 2026 Dr. Geetanjali Saxena. All rights reserved.
                </p>
            </div>
        </footer>
    )
}