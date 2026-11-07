"use client"

import { useRef, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { Search, X } from "lucide-react"
import { sortOptions } from "@/lib/shop"

export default function ShopToolbar() {
    const router = useRouter()
    const pathname = usePathname()
    const params = useSearchParams()

    const [q, setQ] = useState(params.get("q") ?? "")
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

    // Change one URL param and keep all the others (category, sort, q).
    function update(key: string, value: string) {
        const next = new URLSearchParams(window.location.search)
        if (value) next.set(key, value)
        else next.delete(key)
        const qs = next.toString()
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    }

    function onSearch(value: string) {
        setQ(value)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => update("q", value.trim()), 300) // wait until typing pauses
    }

    return (
        <div className="flex flex-wrap items-center gap-3">
            <label className="flex min-h-11 w-full items-center gap-2 rounded-lg border bg-card px-3 text-muted-foreground focus-within:ring-3 focus-within:ring-ring sm:w-64">
                <Search className="size-4 shrink-0" aria-hidden />
                <input
                    type="text"
                    inputMode="search"
                    value={q}
                    onChange={(e) => onSearch(e.target.value)}
                    placeholder="Search products…"
                    aria-label="Search products"
                    className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
                />
                {q && (
                    <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                            setQ("")
                            clearTimeout(timer.current)
                            update("q", "")
                        }}
                        className="rounded p-1 hover:text-foreground"
                    >
                        <X className="size-4" />
                    </button>
                )}
            </label>

            <label className="flex min-h-11 items-center gap-2 rounded-lg border bg-card px-3 text-sm font-semibold focus-within:ring-3 focus-within:ring-ring">
                <span className="text-muted-foreground">Sort:</span>
                <select
                    value={params.get("sort") ?? "featured"}
                    onChange={(e) => update("sort", e.target.value === "featured" ? "" : e.target.value)}
                    aria-label="Sort products"
                    className="cursor-pointer bg-transparent outline-none"
                >
                    {sortOptions.map((o) => (
                        <option key={o.value} value={o.value} className="bg-card text-foreground">
                            {o.label}
                        </option>
                    ))}
                </select>
            </label>
        </div>
    )
}