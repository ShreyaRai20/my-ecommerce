"use server"

import { revalidatePath } from "next/cache"
import { isAdmin } from "@/lib/auth"
import { createProduct } from "@/lib/products"
import { productSchema, type ProductFormValues } from "@/lib/zod/product"

type Result = { ok: true } | { ok: false; error: string; field?: "slug" }

export async function createProductAction(values: ProductFormValues): Promise<Result> {
    // Server actions can be called by anyone, so the admin check lives here.
    if (!(await isAdmin())) return { ok: false, error: "You don't have permission to do this." }

    const parsed = productSchema.safeParse(values)
    if (!parsed.success) return { ok: false, error: "Please check the form and try again." }

    const res = await createProduct(parsed.data)
    if (!res.ok) {
        return res.reason === "slug"
            ? { ok: false, field: "slug", error: "A product with this slug already exists" }
            : { ok: false, error: "That category doesn't exist." }
    }

    revalidatePath("/admin/products")
    revalidatePath("/shop")
    revalidatePath("/")
    return { ok: true }
}