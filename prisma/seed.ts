import "dotenv/config"
import { prisma } from "../lib/prisma"
import { categories, products } from "../lib/data"

async function main() {
  for (const [i, c] of categories.entries()) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: { title: c.title, position: i },
      create: { slug: c.slug, title: c.title, position: i },
    })
  }

  for (const p of products) {
    const published = (p.status ?? "published") === "published"
    const data = {
      name: p.name,
      description: p.description ?? "",
      status: published ? ("PUBLISHED" as const) : ("DRAFT" as const),
      featured: !!p.featured,
      publishedAt: published ? new Date() : null,
      price: p.price * 100,
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold ?? 5,
      category: { connect: { slug: p.categorySlug } },
    }
    await prisma.product.upsert({ where: { slug: p.slug }, update: data, create: { slug: p.slug, ...data } })
  }
}

main().finally(() => prisma.$disconnect())