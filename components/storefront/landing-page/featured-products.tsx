import Link from "next/link"
import { Button } from "@/components/ui/button"
import { products } from "@/lib/data"
import ProductCard from "../common/product-card"
import { getFeaturedProducts } from "@/lib/products"

export default async function FeaturedProducts() {
    const featured = await getFeaturedProducts(4)
    if (featured.length === 0) return null

    return (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h2 className="font-heading text-3xl font-bold">Featured products</h2>
                    <p className="mt-1 text-sm text-muted-foreground">Our most-loved pieces</p>
                </div>
                <Button variant="outline" nativeButton={false} render={<Link href="/shop" />}>
                    Shop all
                </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {featured.map((p) => (
                    <ProductCard key={p.id} product={p} />
                ))}
            </div>
        </section>
    )
}