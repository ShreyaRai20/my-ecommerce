import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/format"
import type { Product } from "@/lib/data"
import PlaceholderArt from "./placeholder-art"

// Show "Only N left" when stock is below this number
const LOW_STOCK_BELOW = 5

export default function ProductCard({ product }: { product: Product }) {
    const soldOut = product.stock <= 0
    const low = !soldOut && product.stock < LOW_STOCK_BELOW
    const href = `/shop/${product.slug}`

    return (
        <Card className="gap-3 p-4">
            <Link href={href} tabIndex={-1} aria-hidden className="block overflow-hidden rounded-lg">
                <PlaceholderArt className="aspect-square" />
            </Link>

            <div>
                <p className="text-sm text-muted-foreground">{product.category}</p>
                <Link href={href} className="font-semibold hover:underline">
                    {product.name}
                </Link>
                {low && (
                    <p className="mt-1 text-xs font-semibold text-warning">Only {product.stock} left</p>
                )}
            </div>

            <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                <span className="font-heading text-xl font-bold">{formatPrice(product.price)}</span>
                {soldOut ? (
                    <Button disabled>Sold out</Button>
                ) : (
                    <Button nativeButton={false} render={<Link href={href} />}>
                        View
                    </Button>
                )}
            </div>
        </Card>
    )
}