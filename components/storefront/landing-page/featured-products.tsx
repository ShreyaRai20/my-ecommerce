import ProductCard from "../common/product-card"
import { getFeaturedProducts } from "@/lib/products"
import { Stagger, StaggerItem } from "../../common/motion"
import SectionHeading from "./section-heading"

export default async function FeaturedProducts() {
    const featured = await getFeaturedProducts(4)
    if (featured.length === 0) return null

    return (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHeading
                kicker="Featured"
                title="Featured products"
                description="Our most-loved pieces"
                href="/shop"
                linkLabel="Shop all"
            />
            <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {featured.map((p) => (
                    <StaggerItem key={p.id}>
                        <ProductCard product={p} />
                    </StaggerItem>
                ))}
            </Stagger>
        </section>
    )
}