"use server"

import { prisma } from "@/lib/prisma"
import { ContactInput, contactSchema } from "@/lib/zod/contact";

export async function sendContactMessageAction(
    input: ContactInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
    const parsed = contactSchema.safeParse(input)
    if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid message" }
    }
    const v = parsed.data

    // Bots fill the hidden field. Pretend it worked.
    if (v.website) return { ok: true }

    await prisma.contactMessage.create({
        data: { name: v.name, email: v.email, subject: v.subject, message: v.message },
    })
    return { ok: true }
}