import ProductForm from "@/components/admin/products/product-form"
import { getCategories } from "@/lib/products"
import type { Metadata } from "next"

export const metadata: Metadata = { title: "Add product" }

export default async function NewProductPage() {
    const categories = await getCategories()
    return (
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <ProductForm categories={categories} />
        </div>
    )
}