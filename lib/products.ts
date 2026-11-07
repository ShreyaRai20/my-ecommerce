import { prisma } from "@/lib/prisma"
import type { Prisma } from "@/lib/generated/prisma/client"
import type { Product } from "@/lib/data"
import type { ProductFormValues } from "@/lib/zod/product"
import { cacheLife, cacheTag } from "next/cache"

export type ProductStatus = "draft" | "published"

export type StoredProduct = Product & {
  comparePrice?: number
  variantLabel?: string
  variants?: { label: string; priceDelta: number; stock: number }[]
  images?: string[]
}

const toPaise = (rupees: number) => Math.round(rupees * 100)

const include = {
  category: true,
  images: { orderBy: { position: "asc" } },
  variants: { orderBy: { position: "asc" } },
} satisfies Prisma.ProductInclude

// Converts a database row into the shape your components already use (rupees, lowercase status).
function toProduct(p: Prisma.ProductGetPayload<{ include: typeof include }>): StoredProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category.title,
    categorySlug: p.category.slug,
    price: p.price / 100,
    comparePrice: p.comparePrice != null ? p.comparePrice / 100 : undefined,
    // With variants, the stock is the total across variants.
    stock: p.variants.length ? p.variants.reduce((n, v) => n + v.stock, 0) : p.stock,
    featured: p.featured,
    status: p.status === "PUBLISHED" ? "published" : "draft",
    lowStockThreshold: p.lowStockThreshold,
    description: p.description,
    sizes: p.variants.length ? p.variants.map((v) => v.label) : undefined,
    variantLabel: p.variantLabel ?? undefined,
    variants: p.variants.map((v) => ({ label: v.label, priceDelta: v.priceDelta / 100, stock: v.stock })),
    images: p.images.map((i) => i.url),
    details: p.details as { label: string; value: string }[],
  }
}

// ADMIN ONLY: includes drafts, never cached. Use it inside <Suspense>.
export async function getProducts(): Promise<StoredProduct[]> {
  const rows = await prisma.product.findMany({ include, orderBy: { createdAt: "desc" } })
  return rows.map(toProduct)
}

// STOREFRONT: published products only.
export async function getPublishedProducts(): Promise<StoredProduct[]> {
  "use cache"
  cacheTag("products")
  cacheLife("hours")
  const rows = await prisma.product.findMany({
    where: { status: "PUBLISHED" },
    include,
    orderBy: { publishedAt: "desc" },
  })
  return rows.map(toProduct)
}

// STOREFRONT: a draft slug returns null, so the page can call notFound().
export async function getPublishedProductBySlug(slug: string): Promise<StoredProduct | null> {
  "use cache"
  cacheTag("products")
  cacheLife("hours")
  const row = await prisma.product.findFirst({ where: { slug, status: "PUBLISHED" }, include })
  return row ? toProduct(row) : null
}

// STOREFRONT: "You may also like" (same category, published only).
export async function getRelatedProducts(
  product: { id: string; categorySlug: string },
  limit = 3,
): Promise<StoredProduct[]> {
  "use cache"
  cacheTag("products")
  cacheLife("hours")
  const rows = await prisma.product.findMany({
    where: { status: "PUBLISHED", id: { not: product.id }, category: { slug: product.categorySlug } },
    include,
    take: limit,
    orderBy: { publishedAt: "desc" },
  })
  return rows.map(toProduct)
}

export async function getCategories() {
  "use cache"
  cacheTag("categories")
  cacheLife("hours")
  return prisma.category.findMany({
    orderBy: { position: "asc" },
    select: { id: true, slug: true, title: true },
  })
}

export async function createProduct(data: ProductFormValues) {
  const published = data.status === "published"
  const hasVariants = data.variants.length > 0

  try {
    await prisma.product.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        status: published ? "PUBLISHED" : "DRAFT",
        publishedAt: published ? new Date() : null,
        price: toPaise(data.price),
        comparePrice: data.comparePrice != null ? toPaise(data.comparePrice) : null,
        stock: hasVariants ? 0 : (data.stock ?? 0),
        lowStockThreshold: data.lowStockThreshold,
        category: { connect: { slug: data.category } },
        variantLabel: hasVariants ? data.variantLabel : null,
        variants: {
          create: data.variants.map((v, i) => ({
            label: v.label,
            priceDelta: toPaise(v.priceDelta),
            stock: v.stock,
            position: i,
          })),
        },
        details: data.details,
      },
    })
    return { ok: true as const }
  } catch (e) {
    const code = (e as { code?: string }).code
    if (code === "P2002") return { ok: false as const, reason: "slug" as const }
    if (code === "P2025") return { ok: false as const, reason: "category" as const }
    throw e
  }
}