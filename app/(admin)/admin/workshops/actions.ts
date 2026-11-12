"use server"

import { updateTag } from "next/cache"
import { UTApi } from "uploadthing/server"
import { getIsAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { workshopSchema, type WorkshopInput } from "@/lib/zod/workshop"

const utapi = new UTApi()

type Result =
  | { ok: true; id: string }
  | { ok: false; error: string; field?: "slug" }

function toData(v: WorkshopInput) {
  return {
    slug: v.slug,
    title: v.title,
    shortDescription: v.shortDescription,
    description: v.description,
    status: v.status,
    coverUrl: v.coverUrl,
    coverKey: v.coverKey,
    format: v.format,
    venue: v.venue,
    seats: v.seats,
    fee: Math.round(v.fee * 100),
    datesAnnounced: v.datesAnnounced,
    datesNote: v.datesNote,
    details: v.details.filter((d) => d.label && d.value),
  }
}

// Admin types IST; store UTC.
function toDays(v: WorkshopInput) {
  if (!v.datesAnnounced) return []
  return v.days.map((d) => ({
    startsAt: new Date(`${d.date}T${d.start}:00+05:30`),
    endsAt: new Date(`${d.date}T${d.end}:00+05:30`),
  }))
}

export async function createWorkshopAction(input: WorkshopInput): Promise<Result> {
  if (!(await getIsAdmin())) return { ok: false, error: "Not allowed" }

  const parsed = workshopSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid data" }
  }
  const v = parsed.data

  const taken = await prisma.workshop.findUnique({
    where: { slug: v.slug },
    select: { id: true },
  })
  if (taken) return { ok: false, error: "That slug is already used", field: "slug" }

  const workshop = await prisma.workshop.create({
    data: {
      ...toData(v),
      publishedAt: v.status === "PUBLISHED" ? new Date() : null,
      days: { create: toDays(v) },
    },
    select: { id: true },
  })

  updateTag("workshops")
  return { ok: true, id: workshop.id }
}

export async function updateWorkshopAction(
  id: string,
  input: WorkshopInput,
): Promise<Result> {
  if (!(await getIsAdmin())) return { ok: false, error: "Not allowed" }

  const parsed = workshopSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid data" }
  }
  const v = parsed.data

  const existing = await prisma.workshop.findUnique({
    where: { id },
    select: { publishedAt: true, coverKey: true },
  })
  if (!existing) return { ok: false, error: "Workshop not found" }

  const clash = await prisma.workshop.findFirst({
    where: { slug: v.slug, NOT: { id } },
    select: { id: true },
  })
  if (clash) return { ok: false, error: "That slug is already used", field: "slug" }

  await prisma.workshop.update({
    where: { id },
    data: {
      ...toData(v),
      publishedAt: v.status === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : null,
      // replace all days with what the form sent
      days: { deleteMany: {}, create: toDays(v) },
    },
  })

  // Cover was replaced or removed: delete the old file from UploadThing.
  if (existing.coverKey && existing.coverKey !== v.coverKey) {
    try {
      await utapi.deleteFiles(existing.coverKey)
    } catch (e) {
      console.error("Could not delete old cover", e)
    }
  }

  updateTag("workshops")
  return { ok: true, id }
}