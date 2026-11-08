import * as z from "zod"

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100, "Keep it under 100 characters"),
  email: z.email("Enter a valid email"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9][0-9\s-]{8,14}$/, "Enter a valid phone number"),
  notes: z.string().trim().max(500, "Keep it under 500 characters"),
})

export const bookingSchema = contactSchema.extend({
  optionId: z.string().min(1),
  mode: z.enum(["IN_PERSON", "ONLINE"]),
  startsAt: z.iso.datetime(),
})

export type ContactValues = z.infer<typeof contactSchema>
export type BookingValues = z.infer<typeof bookingSchema>