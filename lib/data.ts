// Sample data for building the UI. Later we can replace this file with real data.

export type Service = {
  id: string
  slug: string
  title: string
  shortDescription: string
  durationMinutes?: number
  mode: "in-person" | "online" | "both"
  price?: number // leave undefined to show "Contact for fee"
}

export type Category = { id: string; slug: string; title: string }

export type ProductStatus = "draft" | "published"

export type Product = {
  id: string
  slug: string
  name: string
  category: string
  categorySlug: string
  price: number
  stock: number
  featured?: boolean
  // added for admin + product page
  status?: ProductStatus // undefined is treated as "published"
  lowStockThreshold?: number // defaults to 5
  description?: string
  sizes?: string[]
  details?: { label: string; value: string }[],
  images?: string[]
}

export const services: Service[] = [
  { id: "s1", slug: "tarot", title: "Tarot", shortDescription: "Guidance on love, career, money and health", mode: "both" },
  { id: "s2", slug: "astrology", title: "Astrology", shortDescription: "See how the planets shape your path", mode: "both" },
  { id: "s3", slug: "akashic-records", title: "Akashic Records", shortDescription: "Answers and healing from the records", mode: "both" },
  { id: "s4", slug: "vastu-shastra", title: "Vastu Shastra", shortDescription: "Align your home with success and wellbeing", mode: "in-person" },
  { id: "s5", slug: "past-life-regression", title: "Past Life Regression", shortDescription: "Heal karmic patterns at their source", mode: "both" },
  { id: "s6", slug: "theta-healing", title: "Theta Healing", shortDescription: "Release limiting beliefs and emotions", mode: "both" },
]

export const categories: Category[] = [
  { id: "c1", slug: "rudraksh", title: "Rudraksh" },
  { id: "c2", slug: "crystals", title: "Crystals" },
  { id: "c3", slug: "oracle-tarot-cards", title: "Oracle & tarot cards" },
  { id: "c4", slug: "vastu-items", title: "Vastu items" },
]