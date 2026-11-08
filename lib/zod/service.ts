import { z } from "zod"

export const serviceSchema = z.object({
  title: z.string().min(1, "Title is required"),
  slug: z.string().min(1, "Slug is required"),
  shortDescription: z.string(),
  description: z.string(),
  mode: z.enum(["IN_PERSON", "ONLINE", "BOTH"]),
  active: z.boolean(),

  options: z.array(
    z.object({
      durationMinutes: z.number().int().min(1, "Duration must be at least 1 minute"),
      price: z.number().min(0, "Price cannot be negative").optional(),
    })
  ).min(1, "Add at least one session option"),
})

export type ServiceFormValues = z.infer<typeof serviceSchema>