import type { Metadata } from "next"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { getCategories, getPublishedProducts } from "@/lib/products"
import { applyFilters, parseSort } from "@/lib/shop"
import ProductCard from "@/components/storefront/common/product-card"
import CategoryFilter from "@/components/storefront/shop/category-filter"
import ShopToolbar from "@/components/storefront/shop/shop-toolbar"

export const metadata: Metadata = { title: "Shop" }

type SearchParams = Promise<{ category?: string; q?: string; sort?: string }>

// The page itself does NOT read searchParams. It only passes the promise down,
// so Next.js can prerender this shell and stream the products in.
export default function ShopPage({ searchParams }: { searchParams: SearchParams }) {
    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <Suspense fallback={<ShopSkeleton />}>
                <ShopContent searchParams={searchParams} />
            </Suspense>
        </div>
    )
}

async function ShopContent({ searchParams }: { searchParams: SearchParams }) {
    const { category: slug, q, sort: sortParam } = await searchParams

    // Both reads are cached and only return published products.
    const [categories, products] = await Promise.all([getCategories(), getPublishedProducts()])

    // /shop?category=crystals -> only crystals. Unknown category -> 404.
    const category = slug ? categories.find((c) => c.slug === slug) : undefined
    if (slug && !category) notFound()

    const sort = parseSort(sortParam)
    const items = applyFilters(products, { category: category?.slug, q, sort })

    return (
        <>
            <header className="mb-6">
                <h1 className="font-heading text-4xl font-bold tracking-tight">
                    {category ? category.title : "Shop"}
                </h1>
            </header>

            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <CategoryFilter
                    categories={categories}
                    active={category?.slug}
                    q={q}
                    sort={sort === "featured" ? undefined : sort}
                />
                <ShopToolbar />
            </div>

            {items.length ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {items.map((p) => (
                        <ProductCard key={p.id} product={p} />
                    ))}
                </div>
            ) : (
                <p className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
                    No products found. Try a different search or category.
                </p>
            )}
        </>
    )
}

function ShopSkeleton() {
    return (
        <>
            <div className="mb-6 h-10 w-48 animate-pulse rounded-md bg-muted" />
            <div className="mb-8 h-11 w-96 max-w-full animate-pulse rounded-full bg-muted" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-muted" />
                ))}
            </div>
        </>
    )
}