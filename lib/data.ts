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

export const products: Product[] = [
  // Rudraksh
  { id: "p1", slug: "5-mukhi-rudraksh-mala", name: "5 Mukhi Rudraksh Mala", category: "Rudraksh", categorySlug: "rudraksh", price: 1999, stock: 2, featured: true },
  { id: "p2", slug: "6-mukhi-rudraksh-bracelet", name: "6 Mukhi Rudraksh Bracelet", category: "Rudraksh", categorySlug: "rudraksh", price: 1299, stock: 12 },
  { id: "p3", slug: "gauri-shankar-pendant", name: "Gauri Shankar Pendant", category: "Rudraksh", categorySlug: "rudraksh", price: 2499, stock: 6 },
  // Crystals
  { id: "p4", slug: "rose-quartz-bracelet", name: "Rose Quartz Bracelet", category: "Crystals", categorySlug: "crystals", price: 799, stock: 3, featured: true },
  { id: "p5", slug: "amethyst-pyramid", name: "Amethyst Pyramid", category: "Crystals", categorySlug: "crystals", price: 1450, stock: 14, featured: true },
  { id: "p6", slug: "clear-quartz-point", name: "Clear Quartz Point", category: "Crystals", categorySlug: "crystals", price: 599, stock: 20 },
  { id: "p7", slug: "selenite-wand", name: "Selenite Wand", category: "Crystals", categorySlug: "crystals", price: 450, stock: 0 },
  { id: "p14", slug: "sphatik-mala", name: "Sphatik Mala", category: "Crystals", categorySlug: "crystals", price: 950, stock: 18, status: "draft" },
  // Oracle & tarot cards
  { id: "p8", slug: "rider-waite-tarot-deck", name: "Rider-Waite Tarot Deck", category: "Oracle & tarot cards", categorySlug: "oracle-tarot-cards", price: 1250, stock: 24, featured: true },
  { id: "p9", slug: "angel-oracle-cards", name: "Angel Oracle Cards", category: "Oracle & tarot cards", categorySlug: "oracle-tarot-cards", price: 1100, stock: 9 },
  { id: "p10", slug: "tarot-card-pouch", name: "Tarot Card Pouch", category: "Oracle & tarot cards", categorySlug: "oracle-tarot-cards", price: 350, stock: 30 },
  // Vastu items
  { id: "p11", slug: "vastu-pyramid-set", name: "Vastu Pyramid Set", category: "Vastu items", categorySlug: "vastu-items", price: 899, stock: 15 },
  { id: "p12", slug: "gomti-chakra-set", name: "Gomti Chakra Set", category: "Vastu items", categorySlug: "vastu-items", price: 399, stock: 5 },
  { id: "p13", slug: "brass-om-yantra", name: "Brass Om Yantra", category: "Vastu items", categorySlug: "vastu-items", price: 1199, stock: 8 },
]