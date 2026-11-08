// lib/zod/availability.ts
import * as z from "zod"

export const availabilitySchema = z
  .object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date"),
    start: z.string().regex(/^\d{2}:\d{2}$/, "Choose a start time"),
    end: z.string().regex(/^\d{2}:\d{2}$/, "Choose an end time"),
    repeatWeeks: z.number().int().min(1).max(12),
    mode: z.enum(["BOTH", "ONLINE", "IN_PERSON"]),
  })
  .refine((v) => v.end > v.start, {
    path: ["end"],
    message: "End time must be after the start time",
  })

export type AvailabilityValues = z.infer<typeof availabilitySchema>