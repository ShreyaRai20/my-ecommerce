// lib/orders.ts
// Amounts on orders are in paise (like the database). Divide by 100 before formatPrice().
import { prisma } from "@/lib/prisma"
import type { Prisma, OrderStatus } from "@/lib/generated/prisma/client"
import type { CheckoutValues } from "@/lib/zod/checkout"

export class OrderError extends Error {}

const orderInclude = { items: { orderBy: { id: "asc" } } } satisfies Prisma.OrderInclude
export type OrderWithItems = Prisma.OrderGetPayload<{ include: typeof orderInclude }>

// Prisma's default transaction timeout is 5s, which is easy to exceed on a serverless database.
const TX_OPTIONS = { maxWait: 10_000, timeout: 20_000 }

/* ---------- Place an order (customer) ---------- */

export async function createOrder(clerkUserId: string, input: CheckoutValues) {
  return prisma.$transaction(async (tx) => {
    const ids = [...new Set(input.items.map((i) => i.productId))]
    const products = await tx.product.findMany({
      where: { id: { in: ids }, status: "PUBLISHED" },
      include: { variants: true, images: { orderBy: { position: "asc" }, take: 1 } },
    })
    const byId = new Map(products.map((p) => [p.id, p]))

    const lines: {
      productId: string
      name: string
      variantLabel: string | null
      image: string | null
      unitPrice: number
      quantity: number
    }[] = []

    for (const item of input.items) {
      const p = byId.get(item.productId)
      if (!p) throw new OrderError("An item in your cart is no longer available.")

      let unitPrice = p.price
      let variantLabel: string | null = null

      if (p.variants.length > 0) {
        const v = p.variants.find((v) => v.label === item.size)
        if (!v) throw new OrderError(`Please choose an option for ${p.name}.`)
        unitPrice += v.priceDelta
        variantLabel = v.label
        // Only decrements if enough stock is left, so two orders can't both take the last one.
        const res = await tx.productVariant.updateMany({
          where: { id: v.id, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        })
        if (res.count === 0) throw new OrderError(`${p.name} (${v.label}) is out of stock.`)
      } else {
        const res = await tx.product.updateMany({
          where: { id: p.id, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        })
        if (res.count === 0) throw new OrderError(`${p.name} is out of stock.`)
      }

      lines.push({
        productId: p.id,
        name: p.name,
        variantLabel,
        image: p.images[0]?.url ?? null,
        unitPrice,
        quantity: item.quantity,
      })
    }

    const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0)

    const order = await tx.order.create({
      data: {
        clerkUserId,
        name: input.name,
        email: input.email || null,
        phone: input.phone,
        line1: input.line1,
        line2: input.line2 || null,
        city: input.city,
        state: input.state,
        pincode: input.pincode,
        notes: input.notes,
        subtotal,
        total: subtotal,
        items: { create: lines },
      },
    })

    // The order is placed, so empty the saved cart in the same transaction.
    await tx.cartItem.deleteMany({ where: { clerkUserId } })

    return order
  }, TX_OPTIONS)
}

/* ---------- Customer reads (never cached, use inside <Suspense>) ---------- */

export async function getOrdersForUser(clerkUserId: string): Promise<OrderWithItems[]> {
  return prisma.order.findMany({
    where: { clerkUserId },
    include: orderInclude,
    orderBy: { createdAt: "desc" },
  })
}

// Scoped to the user, so nobody can open someone else's order by guessing an id.
export async function getOrderForUser(clerkUserId: string, id: string): Promise<OrderWithItems | null> {
  return prisma.order.findFirst({ where: { id, clerkUserId }, include: orderInclude })
}

/* ---------- Admin reads (never cached) ---------- */

export async function getOrders(status?: OrderStatus): Promise<OrderWithItems[]> {
  return prisma.order.findMany({
    where: status ? { status } : undefined,
    include: orderInclude,
    orderBy: { createdAt: "desc" },
    take: 200,
  })
}

export async function getOrderById(id: string): Promise<OrderWithItems | null> {
  return prisma.order.findUnique({ where: { id }, include: orderInclude })
}

// For a "new orders" badge in the admin nav or dashboard.
export async function getPendingOrderCount() {
  return prisma.order.count({ where: { status: "PENDING" } })
}

/* ---------- Admin write ---------- */

// Cancelling puts the stock back. A cancelled order is final (it can't be re-opened).
export async function updateOrderStatus(id: string, status: OrderStatus) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id }, include: { items: true } })
    if (!order) return { ok: false as const, error: "Order not found." }
    if (order.status === status) return { ok: true as const, restocked: false }
    if (order.status === "CANCELLED") {
      return { ok: false as const, error: "A cancelled order can't be changed." }
    }

    let restocked = false
    if (status === "CANCELLED") {
      for (const item of order.items) {
        if (!item.productId) continue // product was deleted
        if (item.variantLabel) {
          await tx.productVariant.updateMany({
            where: { productId: item.productId, label: item.variantLabel },
            data: { stock: { increment: item.quantity } },
          })
        } else {
          await tx.product.updateMany({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          })
        }
      }
      restocked = true
    }

    await tx.order.update({ where: { id }, data: { status } })
    return { ok: true as const, restocked }
  }, TX_OPTIONS)
}

// Customers can cancel only before the order ships.
export const CUSTOMER_CANCELLABLE: OrderStatus[] = ["PENDING", "CONFIRMED"]
export const canCustomerCancel = (status: OrderStatus) => CUSTOMER_CANCELLABLE.includes(status)

async function restockItems(
  tx: Prisma.TransactionClient,
  items: { productId: string | null; variantLabel: string | null; quantity: number }[],
) {
  for (const item of items) {
    if (!item.productId) continue // product was deleted
    if (item.variantLabel) {
      await tx.productVariant.updateMany({
        where: { productId: item.productId, label: item.variantLabel },
        data: { stock: { increment: item.quantity } },
      })
    } else {
      await tx.product.updateMany({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      })
    }
  }
}

export async function cancelOrderForUser(clerkUserId: string, id: string) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findFirst({
      where: { id, clerkUserId },
      include: { items: true },
    })
    if (!order) return { ok: false as const, error: "Order not found." }
    if (order.status === "CANCELLED") return { ok: true as const }

    // Flips the status only if it's still cancellable, so a simultaneous "Shipped" from the admin wins.
    const res = await tx.order.updateMany({
      where: { id, clerkUserId, status: { in: CUSTOMER_CANCELLABLE } },
      data: { status: "CANCELLED" },
    })
    if (res.count === 0) {
      return {
        ok: false as const,
        error: "This order has already been shipped, so it can't be cancelled here. Please contact us.",
      }
    }

    await restockItems(tx, order.items)
    return { ok: true as const }
  }, TX_OPTIONS)
}