import { z } from "zod"

export const contactSchema = z.object({
    name: z.string().trim().min(2, { error: "Enter your name" }).max(80),
    email: z.email({ error: "Enter a valid email" }),
    subject: z.string().trim().max(120),
    message: z
        .string()
        .trim()
        .min(10, { error: "Please write a little more" })
        .max(2000, { error: "Max 2000 characters" }),
    website: z.string(), // honeypot: real people leave this empty
})

export type ContactInput = z.infer<typeof contactSchema>