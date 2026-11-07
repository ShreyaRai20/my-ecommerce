import * as z from "zod"

const variantSchema = z.object({
  label: z.string().trim().min(1, "Enter a label").max(40, "Keep it under 40 characters"),
  priceDelta: z.number({ error: "Enter a number" }).min(0, "Can't be negative").max(1_000_000),
  stock: z.number({ error: "Enter the stock" }).int("Use a whole number").min(0, "Can't be negative"),
})

const detailSchema = z.object({
  label: z.string().trim().min(1, "Enter a label").max(40, "Keep it under 40 characters"),
  value: z.string().trim().min(1, "Enter a value").max(120, "Keep it under 120 characters"),
})

const imageSchema = z.object({
  url: z.string().url(),
  key: z.string(),
})

// Images come in the next step.
export const productSchema = z
  .object({
    name: z.string().trim().min(2, "Enter a product name").max(100, "Keep the name under 100 characters"),
    slug: z
      .string()
      .trim()
      .min(2, "Enter a slug")
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes only"),
    description: z.string().trim().max(2000, "Keep the description under 2000 characters"),
    category: z.string().min(1, "Choose a category"),
    status: z.enum(["draft", "published"]),

    // Pricing and stock
    price: z
      .number({ error: "Enter a price" })
      .min(0, "Price can't be negative")
      .max(1_000_000, "That price looks too high"),
    comparePrice: z.number({ error: "Enter a number" }).min(0, "Price can't be negative").optional(),
    stock: z.number({ error: "Enter the stock" }).int("Use a whole number").min(0, "Stock can't be negative").optional(),
    lowStockThreshold: z.number({ error: "Enter a number" }).int("Use a whole number").min(0, "Can't be negative"),

    // Variants and details
    variantLabel: z.string().trim().max(40, "Keep it under 40 characters"),
    variants: z.array(variantSchema).max(20, "Up to 20 variants"),
    details: z.array(detailSchema).max(20, "Up to 20 details"),

    // images
    images: z.array(imageSchema).max(8, "Up to 8 images"),
    // featured
    featured: z.boolean(),
  })
  .refine((d) => d.comparePrice === undefined || d.comparePrice > d.price, {
    path: ["comparePrice"],
    message: "Compare-at price should be higher than the price",
  })
  .refine((d) => d.variants.length > 0 || d.stock !== undefined, {
    path: ["stock"],
    message: "Enter the stock",
  })
  .refine((d) => d.variants.length === 0 || d.variantLabel.length > 0, {
    path: ["variantLabel"],
    message: "Name the option, e.g. Bead size",
  })
  .refine((d) => new Set(d.variants.map((v) => v.label.toLowerCase())).size === d.variants.length, {
    path: ["variants"],
    message: "Each variant needs a different label",
  })

export type ProductFormValues = z.infer<typeof productSchema>