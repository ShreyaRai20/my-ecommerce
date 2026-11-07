import Link from "next/link"
import { cn } from "@/lib/utils"

type CategoryOption = { id: string; slug: string; title: string }

export default function CategoryFilter({
    categories,
    active,
    q,
    sort,
}: {
    categories: CategoryOption[]
    active?: string
    q?: string
    sort?: string // pass only when it is not "featured"
}) {
    const items: { slug: string | undefined; title: string }[] = [
        { slug: undefined, title: "All" },
        ...categories,
    ]

    // Keep the search text and sort order when the category changes.
    function hrefFor(slug?: string) {
        const p = new URLSearchParams()
        if (slug) p.set("category", slug)
        if (q) p.set("q", q)
        if (sort) p.set("sort", sort)
        const qs = p.toString()
        return qs ? `/shop?${qs}` : "/shop"
    }

    return (
        <nav aria-label="Product categories" className="flex flex-wrap gap-2">
            {items.map((c) => {
                const isActive = c.slug === active
                return (
                    <Link
                        key={c.slug ?? "all"}
                        href={hrefFor(c.slug)}
                        scroll={false}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                            "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors",
                            isActive
                                ? "border-primary bg-primary text-primary-foreground"
                                : "bg-card hover:bg-accent"
                        )}
                    >
                        {c.title}
                    </Link>
                )
            })}
        </nav>
    )
}