import { Suspense } from "react"
import { notFound } from "next/navigation"
import { getCategories, getProductForEdit } from "@/lib/products"
import ProductForm from "@/components/admin/products/product-form"

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
    return (
        <Suspense fallback={<p className="py-12 text-center text-muted-foreground">Loading product…</p>}>
            <EditProduct params={params} />
        </Suspense>
    )
}

async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const [product, categories] = await Promise.all([getProductForEdit(id), getCategories()])
    if (!product) notFound()
    return <ProductForm categories={categories} productId={id} initialValues={product} />
}