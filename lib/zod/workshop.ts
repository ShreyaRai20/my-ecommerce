import { z } from "zod"

const timeRe = /^([01]\d|2[0-3]):[0-5]\d$/

// Plain shape only. Day rules are checked below, and only when dates are set.
export const workshopDaySchema = z.object({
  date: z.string(),
  start: z.string(),
  end: z.string(),
})

export const workshopSchema = z
  .object({
    title: z.string().trim().min(3, { error: "Add a title" }).max(120),
    slug: z
      .string()
      .trim()
      .min(3, { error: "Add a slug" })
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
        error: "Lowercase letters, numbers and dashes only",
      }),
    shortDescription: z.string().trim().max(200, { error: "Max 200 characters" }),
    description: z.string().trim().max(5000),
    status: z.enum(["DRAFT", "PUBLISHED"]),

    coverUrl: z.string().nullable(),
    coverKey: z.string().nullable(),

    datesAnnounced: z.boolean(),
    days: z.array(workshopDaySchema),
    datesNote: z.string().trim().max(200),

    format: z.enum(["ONLINE", "IN_PERSON"]),
    venue: z.string().trim().max(300),

    seats: z
      .number({ error: "Enter number of seats" })
      .int({ error: "Whole number" })
      .min(1, { error: "At least 1 seat" }),
    fee: z
      .number({ error: "Enter a fee (0 for free)" })
      .min(0, { error: "Can't be negative" }),

    details: z.array(
      z.object({ label: z.string().trim().max(60), value: z.string().trim().max(200) }),
    ),
  })
  .superRefine((v, ctx) => {
    if (v.datesAnnounced) {
      if (v.days.length === 0) {
        ctx.addIssue({ code: "custom", path: ["days"], message: "Add at least one day" })
      }
      v.days.forEach((d, i) => {
        if (!d.date) {
          ctx.addIssue({ code: "custom", path: ["days", i, "date"], message: "Pick a date" })
        }
        if (!timeRe.test(d.start)) {
          ctx.addIssue({ code: "custom", path: ["days", i, "start"], message: "Start time" })
        }
        if (!timeRe.test(d.end)) {
          ctx.addIssue({ code: "custom", path: ["days", i, "end"], message: "End time" })
        } else if (timeRe.test(d.start) && d.end <= d.start) {
          ctx.addIssue({
            code: "custom",
            path: ["days", i, "end"],
            message: "End must be after start",
          })
        }
      })
    } else if (!v.datesNote) {
      ctx.addIssue({
        code: "custom",
        path: ["datesNote"],
        message: "Tell people roughly when, e.g. “March 2027”",
      })
    }

    if (v.status === "PUBLISHED" && !v.shortDescription) {
      ctx.addIssue({
        code: "custom",
        path: ["shortDescription"],
        message: "Needed before publishing",
      })
    }
  })

export type WorkshopInput = z.infer<typeof workshopSchema>