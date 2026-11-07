import Link from "next/link"
import { cn } from "@/lib/utils"
import { categories } from "@/lib/data"

export default function CategoryFilter({ active }: { active?: string }) {
    const items = [{ slug: undefined, title: "All" }, ...categories]

    return (
        <nav aria-label="Product categories" className="flex flex-wrap gap-2">
            {items.map((c) => {
                const isActive = (c.slug ?? undefined) === active
                return (
                    <Link
                        key={c.slug ?? "all"}
                        href={c.slug ? `/shop?category=${c.slug}` : "/shop"}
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