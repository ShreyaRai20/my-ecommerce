
"use client"

import { useActionState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Loader2, CheckCircle2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { registerForWorkshop, RegistrationState } from "@/app/(store)/workshops/[slug]/register/actions"

const initialState: RegistrationState = {
    success: false,
    message: "",
}

type Props = {
    slug: string
}

export default function WorkshopRegistrationForm({ slug }: Props) {
    const [state, action, pending] = useActionState(
        registerForWorkshop,
        initialState
    )

    const router = useRouter()

    useEffect(() => {
        if (state.success) {
            toast.add({
                title: "Registration successful!",
                description: state.message,
            })

            router.push(`/workshops/${slug}/register/success`)
        }
    }, [state.success, state.message, slug, router])

    if (state.success) {
        return (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
                <CheckCircle2 className="size-12 text-green-600" />

                <h2 className="font-heading text-2xl font-bold">
                    Registration successful!
                </h2>

                <p className="text-muted-foreground">
                    Thank you for registering.
                </p>
            </div>
        )
    }

    return (
        <form action={action} className="space-y-5">
            <input type="hidden" name="slug" value={slug} />

            {state.message && !state.success && (
                <div
                    role="alert"
                    className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                >
                    {state.message}
                </div>
            )}

            {/* Full name */}
            <div className="space-y-2">
                <Label htmlFor="name">Full name *</Label>

                <Input
                    id="name"
                    name="name"
                    placeholder="Enter your full name"
                    required
                    minLength={2}
                    maxLength={100}
                />

                {state.errors?.name?.map((error) => (
                    <p key={error} className="text-sm text-destructive">
                        {error}
                    </p>
                ))}
            </div>

            {/* Email */}
            <div className="space-y-2">
                <Label htmlFor="email">Email address *</Label>

                <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    maxLength={255}
                />

                {state.errors?.email?.map((error) => (
                    <p key={error} className="text-sm text-destructive">
                        {error}
                    </p>
                ))}
            </div>

            {/* Phone */}
            <div className="space-y-2">
                <Label htmlFor="phone">Phone number *</Label>

                <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="+91 98765 43210"
                    required
                />

                {state.errors?.phone?.map((error) => (
                    <p key={error} className="text-sm text-destructive">
                        {error}
                    </p>
                ))}
            </div>

            {/* Optional message */}
            <div className="space-y-2">
                <Label htmlFor="message">
                    Anything you&apos;d like us to know? (Optional)
                </Label>

                <Textarea
                    id="message"
                    name="message"
                    placeholder="Share any questions or additional information..."
                    rows={4}
                    maxLength={500}
                />

                {state.errors?.message?.map((error) => (
                    <p key={error} className="text-sm text-destructive">
                        {error}
                    </p>
                ))}
            </div>

            {/* Submit */}
            <Button
                type="submit"
                size="lg"
                className="w-full"
                disabled={pending}
            >
                {pending ? (
                    <>
                        <Loader2 className="mr-2 size-4 animate-spin" />
                        Registering...
                    </>
                ) : (
                    "Confirm registration"
                )}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
                No payment is required at this stage.
            </p>

            <p className="text-center text-xs text-muted-foreground">
                By registering, you agree to be contacted about this workshop.
            </p>

            {/* Back link */}
            <div className="text-center">
                <Link
                    href={`/workshops/${slug}`}
                    className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
                >
                    Back to workshop
                </Link>
            </div>
        </form>
    )
}
