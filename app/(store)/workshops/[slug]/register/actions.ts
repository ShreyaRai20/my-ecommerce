
"use server"

import { auth } from "@clerk/nextjs/server"
import { revalidatePath } from "next/cache"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

export type RegistrationState = {
    success: boolean
    message: string
    errors?: {
        name?: string[]
        email?: string[]
        phone?: string[]
        message?: string[]
    }
}

const registrationSchema = z.object({
    name: z.string()
        .trim()
        .min(2, "Please enter your full name.")
        .max(100, "Name is too long."),

    email: z.string()
        .trim()
        .email("Please enter a valid email address.")
        .max(255),

    phone: z.string()
        .trim()
        .min(10, "Please enter a valid phone number.")
        .max(15, "Phone number is too long.")
        .regex(/^[+]?[\d\s()-]+$/, "Please enter a valid phone number."),

    message: z.string()
        .trim()
        .max(500, "Message cannot exceed 500 characters.")
        .optional()
        .default(""),
})

export async function registerForWorkshop(
    _previousState: RegistrationState,
    formData: FormData
): Promise<RegistrationState> {
    const { userId } = await auth()

    if (!userId) {
        return {
            success: false,
            message: "Please sign in before registering.",
        }
    }

    const slug = String(formData.get("slug") || "")

    const parsed = registrationSchema.safeParse({
        name: formData.get("name"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        message: formData.get("message") || "",
    })

    if (!parsed.success) {
        return {
            success: false,
            message: "Please correct the errors below.",
            errors: parsed.error.flatten().fieldErrors,
        }
    }

    try {
        const workshop = await prisma.workshop.findUnique({
            where: { slug },
            select: {
                id: true,
                title: true,
                status: true,
                seats: true,
            },
        })

        if (!workshop || workshop.status !== "PUBLISHED") {
            return {
                success: false,
                message: "This workshop is not available for registration.",
            }
        }

        await prisma.$transaction(
            async (tx) => {
                const existing = await tx.workshopRegistration.findUnique({
                    where: {
                        workshopId_clerkUserId: {
                            workshopId: workshop.id,
                            clerkUserId: userId,
                        },
                    },
                })

                if (existing?.status === "CONFIRMED") {
                    throw new Error("ALREADY_REGISTERED")
                }

                const registeredCount =
                    await tx.workshopRegistration.count({
                        where: {
                            workshopId: workshop.id,
                            status: "CONFIRMED",
                        },
                    })

                if (registeredCount >= workshop.seats) {
                    throw new Error("WORKSHOP_FULL")
                }

                if (existing) {
                    await tx.workshopRegistration.update({
                        where: { id: existing.id },
                        data: {
                            name: parsed.data.name,
                            email: parsed.data.email,
                            phone: parsed.data.phone,
                            message: parsed.data.message,
                            status: "CONFIRMED",
                            cancelledBy: null,
                            cancelledAt: null,
                        },
                    })
                } else {
                    await tx.workshopRegistration.create({
                        data: {
                            workshopId: workshop.id,
                            clerkUserId: userId,
                            name: parsed.data.name,
                            email: parsed.data.email,
                            phone: parsed.data.phone,
                            message: parsed.data.message,
                        },
                    })
                }
            },
            {
                isolationLevel: "Serializable",
            }
        )

        revalidatePath("/admin/workshops")
        revalidatePath(`/workshops/${slug}`)

        return {
            success: true,
            message: "Your registration was successful!",
        }
    } catch (error) {
        if (error instanceof Error) {
            if (error.message === "ALREADY_REGISTERED") {
                return {
                    success: false,
                    message: "You are already registered for this workshop.",
                }
            }

            if (error.message === "WORKSHOP_FULL") {
                return {
                    success: false,
                    message: "Sorry, this workshop is now full.",
                }
            }
        }

        // Prisma serialization conflicts can occur when multiple
        // customers register at almost exactly the same time.
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "P2034"
        ) {
            return {
                success: false,
                message: "Registration is busy right now. Please try again.",
            }
        }

        console.error("Workshop registration error:", error)

        return {
            success: false,
            message: "Something went wrong. Please try again.",
        }
    }
}
