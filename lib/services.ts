import { prisma } from "@/lib/prisma"
import type { Prisma } from "@/lib/generated/prisma/client"

const serviceWithOptions = {
  options: {
    orderBy: {
      position: "asc",
    },
  },
} satisfies Prisma.ServiceInclude

export type ServiceWithOptions = Prisma.ServiceGetPayload<{ include: typeof serviceWithOptions }>

export function getServices() {
  return prisma.service.findMany({
    include: serviceWithOptions,
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  })
}

export async function getService(id: string) {
  return prisma.service.findUnique({
    where: { id },
    include: serviceWithOptions,
  })
}

export function getActiveServices() {
  return prisma.service.findMany({
    where: { active: true },
    include: serviceWithOptions,
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  })
}

export function getActiveServiceBySlug(slug: string) {
  return prisma.service.findFirst({
    where: { slug, active: true },
    include: serviceWithOptions,
  })
}