"use client"

import { useState, useTransition } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ContactInput, contactSchema } from "@/lib/zod/contact"
import { sendContactMessageAction } from "@/app/(store)/contact/actions"

export function ContactForm() {
    const [pending, startTransition] = useTransition()
    const [sent, setSent] = useState(false)
    const [serverError, setServerError] = useState<string | null>(null)

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<ContactInput>({
        resolver: zodResolver(contactSchema),
        defaultValues: { name: "", email: "", subject: "", message: "", website: "" },
    })

    function onSubmit(values: ContactInput) {
        setServerError(null)
        startTransition(async () => {
            try {
                const res = await sendContactMessageAction(values)
                if (!res.ok) return setServerError(res.error)
                reset()
                setSent(true)
            } catch {
                setServerError("Something went wrong. Please try again.")
            }
        })
    }

    if (sent) {
        return (
            <div className="rounded-2xl border border-border bg-card p-8 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-success" />
                <h3 className="mt-3 font-heading text-xl font-semibold">Message sent</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                    Thank you for writing. We will reply within one or two working days.
                </p>
                <Button variant="outline" className="mt-5" onClick={() => setSent(false)}>
                    Send another message
                </Button>
            </div>
        )
    }

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 rounded-2xl border border-border bg-card p-6"
            noValidate
        >
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <Label htmlFor="name" className="text-xs text-muted-foreground">Name</Label>
                    <Input id="name" placeholder="Your name" {...register("name")} />
                    {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-xs text-muted-foreground">Email</Label>
                    <Input id="email" type="email" placeholder="you@example.com" {...register("email")} />
                    {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
                </div>
            </div>

            <div className="space-y-1.5">
                <Label htmlFor="subject" className="text-xs text-muted-foreground">Subject (optional)</Label>
                <Input id="subject" placeholder="How can we help?" {...register("subject")} />
            </div>

            <div className="space-y-1.5">
                <Label htmlFor="message" className="text-xs text-muted-foreground">Message</Label>
                <Textarea id="message" rows={6} placeholder="Write your message here" {...register("message")} />
                {errors.message && <p className="text-xs text-destructive">{errors.message.message}</p>}
            </div>

            {/* Honeypot, hidden from people */}
            <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
                {...register("website")}
            />

            {serverError && (
                <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {serverError}
                </p>
            )}

            <Button type="submit" disabled={pending} className="w-full sm:w-auto">
                {pending ? "Sending…" : "Send message"}
            </Button>
        </form>
    )
}