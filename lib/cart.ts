// lib/cart.ts
// Saved carts for logged-in users. Stores only product, size and quantity;
// names, images and prices are always read fresh from Product.
import { prisma } from "@/lib/prisma"

export const MAX_QTY = 10

export type CartInput = { productId: string; size?: string; quantity: number }

export type CartLine = {
  productId: string
  slug: string
  name: string
  category: string
  image: string | null
  size: string // "" when the product has no variants
  quantity: number
  unitPrice: number // rupees, same as Product.price elsewhere in the app
  stock: number // stock for this exact product/size
  available: boolean // false if unpublished, deleted, option removed, or out of stock
}

// Checks the product is published and the size is valid. Returns its stock, or null if not sellable.
async function findSellable(productId: string, size: string) {
  const p = await prisma.product.findFirst({
    where: { id: productId, status: "PUBLISHED" },
    include: { variants: true },
  })
  if (!p) return null
  if (p.variants.length > 0) {
    const v = p.variants.find((v) => v.label === size)
    return v ? { stock: v.stock } : null
  }
  return size === "" ? { stock: p.stock } : null
}

export async function getCart(clerkUserId: string): Promise<CartLine[]> {
  const rows = await prisma.cartItem.findMany({
    where: { clerkUserId },
    orderBy: { updatedAt: "desc" },
    include: {
      product: {
        include: {
          category: true,
          variants: true,
          images: { orderBy: { position: "asc" }, take: 1 },
        },
      },
    },
  })

  return rows.map((row) => {
    const p = row.product
    const hasVariants = p.variants.length > 0
    const variant = p.variants.find((v) => v.label === row.size)
    const valid = p.status === "PUBLISHED" && (hasVariants ? !!variant : row.size === "")
    const stock = hasVariants ? (variant?.stock ?? 0) : p.stock

    return {
      productId: p.id,
      slug: p.slug,
      name: p.name,
      category: p.category.title,
      image: p.images[0]?.url ?? null,
      size: row.size,
      quantity: row.quantity,
      unitPrice: (p.price + (variant?.priceDelta ?? 0)) / 100,
      stock,
      available: valid && stock > 0,
    }
  })
}

// Set the quantity of one line. Quantity 0 removes it.
export async function setCartItem(clerkUserId: string, input: CartInput) {
  const size = input.size ?? ""

  if (input.quantity <= 0) {
    await prisma.cartItem.deleteMany({ where: { clerkUserId, productId: input.productId, size } })
    return { ok: true as const, quantity: 0 }
  }

  const sellable = await findSellable(input.productId, size)
  if (!sellable) return { ok: false as const, error: "This item is no longer available." }
  if (sellable.stock <= 0) return { ok: false as const, error: "This item is out of stock." }

  const quantity = Math.min(input.quantity, MAX_QTY, sellable.stock)
  await prisma.cartItem.upsert({
    where: { clerkUserId_productId_size: { clerkUserId, productId: input.productId, size } },
    create: { clerkUserId, productId: input.productId, size, quantity },
    update: { quantity },
  })
  return { ok: true as const, quantity }
}

// Called once after sign-in: adds the browser (guest) cart into the saved cart.
export async function mergeGuestCart(clerkUserId: string, items: CartInput[]) {
  if (items.length === 0) return

  const existing = await prisma.cartItem.findMany({ where: { clerkUserId } })
  const have = new Map(existing.map((e) => [`${e.productId}|${e.size}`, e.quantity]))

  for (const item of items) {
    const size = item.size ?? ""
    const sellable = await findSellable(item.productId, size)
    if (!sellable || sellable.stock <= 0) continue // skip items that can't be bought anymore

    const key = `${item.productId}|${size}`
    const quantity = Math.min((have.get(key) ?? 0) + item.quantity, MAX_QTY, sellable.stock)
    have.set(key, quantity)

    await prisma.cartItem.upsert({
      where: { clerkUserId_productId_size: { clerkUserId, productId: item.productId, size } },
      create: { clerkUserId, productId: item.productId, size, quantity },
      update: { quantity },
    })
  }
}

export async function clearCart(clerkUserId: string) {
  await prisma.cartItem.deleteMany({ where: { clerkUserId } })
}