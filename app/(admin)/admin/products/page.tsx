import Link from "next/link"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductsTable } from "@/components/admin/products/products-table"
import { getProducts } from "@/lib/products"
import { Suspense } from "react"
import { connection } from "next/server"

export default async function AdminProductsPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <h1 className="font-heading text-3xl font-bold sm:text-4xl">Products</h1>
                    <p className="text-muted-foreground">Manage stock, pricing and visibility</p>
                </div>
                <Button nativeButton={false} render={<Link href="/admin/products/new" />}>
                    <Plus /> Add product
                </Button>
            </div>

            <Suspense fallback={<p className="py-12 text-center text-muted-foreground">Loading products…</p>}>
                <ProductsList />
            </Suspense>
        </div>
    )
}

async function ProductsList() {
    await connection()
    const products = await getProducts()
    return <ProductsTable initial={products} />
}