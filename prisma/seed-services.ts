// Run with:  npx tsx prisma/seed-services.ts
// Safe to run more than once: it only adds sessions that don't exist yet.
import "dotenv/config"
import { PrismaPg } from "@prisma/adapter-pg"
import { PrismaClient } from "../lib/generated/prisma/client"

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }), // direct connection
})

// durationMinutes is a placeholder (30). She can change each one in the admin.
const services = [
  { slug: "tarot", title: "Tarot", shortDescription: "Guidance on love, career, money and health", mode: "BOTH", sortOrder: 1 },
  { slug: "astrology", title: "Astrology", shortDescription: "See how the planets shape your path", mode: "BOTH", sortOrder: 2 },
  { slug: "akashic-records", title: "Akashic Records", shortDescription: "Answers and healing from the records", mode: "BOTH", sortOrder: 3 },
  { slug: "vastu-shastra", title: "Vastu Shastra", shortDescription: "Align your home with success and wellbeing", mode: "IN_PERSON", sortOrder: 4 },
  { slug: "past-life-regression", title: "Past Life Regression", shortDescription: "Heal karmic patterns at their source", mode: "BOTH", sortOrder: 5 },
  { slug: "theta-healing", title: "Theta Healing", shortDescription: "Release limiting beliefs and emotions", mode: "BOTH", sortOrder: 6 },
] as const

async function main() {
  for (const s of services) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: {}, // never overwrite what she has edited
      create: { ...s, durationMinutes: 30 },
    })
  }
  console.log(`Seeded ${services.length} sessions`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())