// Save as: app/(store)/shop/[slug]/page.tsx
import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { notFound } from "next/navigation"
import { Button } from "@/components/ui/button"
import { products, type Product } from "@/lib/data"
import { formatPrice } from "@/lib/format"
import ProductCard from "@/components/storefront/common/product-card"
import { ProductGallery } from "@/components/storefront/shop/product-gallery"
import { ProductPurchase } from "@/components/storefront/shop/product-purchase"

// Show "Only N left" when stock is below this number (same rule as ProductCard)
const LOW_STOCK_BELOW = 5

// Fields the design shows that may not exist on your Product type yet.
// Anything missing is simply hidden / replaced with a fallback.
type ProductExtras = Product & {
    description?: string
    sizes?: string[]
    defaultSize?: string
    images?: unknown[]
    details?: { label: string; value: string }[]
}

type Params = Promise<{ slug: string }>

export function generateStaticParams() {
    return products.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
    const { slug } = await params
    const product = products.find((p) => p.slug === slug)
    return { title: product?.name ?? "Product" }
}

// The page itself does NOT read params. It only passes the promise down,
// so Next.js can prerender this shell and stream the product in.
export default function ProductPage({ params }: { params: Params }) {
    return (
        <Suspense fallback={<ProductSkeleton />}>
            <ProductContent params={params} />
        </Suspense>
    )
}

function ProductSkeleton() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
            <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
                <div className="aspect-[4/3.4] animate-pulse rounded-3xl bg-muted" />
                <div className="flex flex-col gap-5">
                    <div className="h-4 w-64 animate-pulse rounded bg-muted" />
                    <div className="h-12 w-4/5 animate-pulse rounded bg-muted" />
                    <div className="h-9 w-32 animate-pulse rounded bg-muted" />
                    <div className="h-12 w-full animate-pulse rounded bg-muted" />
                </div>
            </div>
        </div>
    )
}

async function ProductContent({ params }: { params: Params }) {
    const { slug } = await params
    const product = products.find((p) => p.slug === slug) as ProductExtras | undefined
    if (!product) notFound()

    const categoryTitle = product.category

    // Related: same category first, then fill with anything else
    const others = products.filter((p) => p.slug !== product.slug)
    const related = [
        ...others.filter((p) => p.categorySlug === product.categorySlug),
        ...others.filter((p) => p.categorySlug !== product.categorySlug),
    ].slice(0, 3)

    const low = product.stock > 0 && product.stock < LOW_STOCK_BELOW
    const details =
        product.details ??
        [
            { label: "Category", value: categoryTitle },
            { label: "Availability", value: product.stock > 0 ? "In stock" : "Sold out" },
            { label: "Shipping", value: "[Details]" },
        ]

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
            <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
                <ProductGallery name={product.name} count={product.images?.length || 4} />

                <div className="flex flex-col gap-5">
                    <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
                        <ol className="flex flex-wrap items-center gap-1.5">
                            <li>
                                <Link href="/" className="hover:text-foreground">Home</Link>
                            </li>
                            <li aria-hidden>/</li>
                            <li>
                                <Link
                                    href={`/shop?category=${product.categorySlug}`}
                                    className="hover:text-foreground"
                                >
                                    {categoryTitle}
                                </Link>
                            </li>
                            <li aria-hidden>/</li>
                            <li aria-current="page" className="text-foreground">{product.name}</li>
                        </ol>
                    </nav>

                    <h1 className="font-heading text-4xl font-extrabold leading-tight sm:text-5xl">
                        {product.name}
                    </h1>
                    <p className="font-heading text-3xl font-bold">{formatPrice(product.price)}</p>

                    {low && (
                        <span className="w-fit rounded-full bg-warning/15 px-3 py-1 text-xs font-semibold text-warning">
                            Only {product.stock} left
                        </span>
                    )}

                    {product.description && (
                        <p className="text-muted-foreground">{product.description}</p>
                    )}

                    <ProductPurchase
                        productId={String(product.id)}
                        slug={product.slug}
                        name={product.name}
                        category={product.category}
                        price={product.price}
                        sizes={product.sizes}
                        defaultSize={product.defaultSize}
                        stock={product.stock}
                    />

                    <div className="flex items-center justify-between gap-4 rounded-xl border bg-accent p-5">
                        <div>
                            <p className="font-semibold">Not sure this is right for you?</p>
                            <p className="text-sm text-muted-foreground">Ask Dr. Geetanjali before you buy.</p>
                        </div>
                        {/* TODO: link to contact / session booking */}
                        <Button variant="outline" nativeButton={false} render={<Link href="/about" />}>
                            Ask
                        </Button>
                    </div>
                </div>
            </div>

            <section aria-labelledby="details-heading" className="mt-14 rounded-2xl border bg-card p-6 sm:p-8">
                <h2 id="details-heading" className="font-heading text-2xl font-bold">Details</h2>
                <dl className="mt-5 grid grid-cols-2 gap-6 md:grid-cols-4">
                    {details.map((d) => (
                        <div key={d.label}>
                            <dt className="text-sm text-muted-foreground">{d.label}</dt>
                            <dd className="font-semibold">{d.value}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            {related.length > 0 && (
                <section aria-labelledby="related-heading" className="mt-16">
                    <h2 id="related-heading" className="font-heading text-3xl font-bold">
                        You may also like
                    </h2>
                    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {related.map((p) => (
                            <ProductCard key={p.id} product={p} />
                        ))}
                    </div>
                </section>
            )}
        </div>
    )
}