"use server"

import { revalidatePath, updateTag } from "next/cache"
import { getIsAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { deleteUploadedFiles } from "@/lib/utapi"

async function guard() {
  if (!(await getIsAdmin())) throw new Error("Forbidden")
}

function refresh() {
  updateTag("products") // refreshes the cached shop, home page and product pages
  revalidatePath("/admin/products") // refreshes the admin table
}

export async function toggleProductStatusAction(id: string) {
  await guard()
  const p = await prisma.product.findUnique({
    where: { id },
    select: { status: true, publishedAt: true },
  })
  if (!p) return

  const publishing = p.status === "DRAFT"
  await prisma.product.update({
    where: { id },
    data: {
      status: publishing ? "PUBLISHED" : "DRAFT",
      publishedAt: publishing ? (p.publishedAt ?? new Date()) : p.publishedAt,
    },
  })
  refresh()
}

export async function deleteProductAction(id: string) {
  await guard()
  const images = await prisma.productImage.findMany({ where: { productId: id }, select: { key: true } })
  await prisma.product.deleteMany({ where: { id } }) // variants and images rows are deleted with it
  await deleteUploadedFiles(images.map((i) => i.key))
  refresh()
}