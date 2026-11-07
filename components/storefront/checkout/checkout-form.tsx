
"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm, type Control } from "react-hook-form"
import * as z from "zod"
import { ShoppingBag } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

import { formatPrice } from "@/lib/format"
import { selectSubtotal, useCartStore, useHydrated } from "@/lib/cart-store"
import { checkoutSchema } from "@/lib/zod/checkout"
import { placeOrderAction } from "@/app/(store)/checkout/actions"

// The form collects delivery details. Cart items are added when submitting.
const formSchema = checkoutSchema.omit({ items: true })

// Separate input and output types to support Zod defaults.
type FormInput = z.input<typeof formSchema>
type FormValues = z.output<typeof formSchema>

type TextName = Exclude<keyof FormInput, "notes">

function TextField({
    control,
    name,
    label,
    placeholder,
    inputMode,
    autoComplete,
}: {
    control: Control<FormInput>
    name: TextName
    label: string
    placeholder?: string
    inputMode?: "text" | "numeric" | "tel" | "email"
    autoComplete?: string
}) {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={name}>{label}</FieldLabel>

                    <Input
                        {...field}
                        value={field.value ?? ""}
                        id={name}
                        className="h-11"
                        placeholder={placeholder}
                        inputMode={inputMode}
                        autoComplete={autoComplete}
                        aria-invalid={fieldState.invalid}
                    />

                    {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                    )}
                </Field>
            )}
        />
    )
}

export default function CheckoutForm({
    defaultName,
    defaultEmail,
}: {
    defaultName: string
    defaultEmail: string
}) {
    const router = useRouter()
    const hydrated = useHydrated()

    const items = useCartStore((s) => s.items)
    const subtotal = useCartStore(selectSubtotal)

    const [formError, setFormError] = useState<string | null>(null)
    const [placed, setPlaced] = useState(false)

    const form = useForm<FormInput, any, FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: defaultName,
            email: defaultEmail,
            phone: "",
            line1: "",
            line2: "",
            city: "",
            state: "",
            pincode: "",
            notes: "",
        },
        mode: "onTouched",
    })

    const { isSubmitting } = form.formState

    const onSubmit = form.handleSubmit(async (values) => {
        setFormError(null)

        // Only IDs, sizes and quantities are sent.
        // The server calculates the actual prices.
        const res = await placeOrderAction({
            ...values,
            items: items.map((i) => ({
                productId: i.productId,
                size: i.size,
                quantity: i.qty,
            })),
        })

        if (!res.ok) {
            setFormError(res.error)
            return
        }

        setPlaced(true)

        // Empty the browser cart after successful order placement.
        useCartStore.setState({ items: [] })

        router.push(`/orders/${res.orderId}?placed=1`)
    })

    if (!hydrated) {
        return (
            <div className="h-96 animate-pulse rounded-xl bg-muted" />
        )
    }

    if (placed) {
        return (
            <p className="py-16 text-center text-muted-foreground">
                Order placed. Taking you to your order…
            </p>
        )
    }

    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed px-6 py-16 text-center">
                <ShoppingBag
                    className="size-10 text-muted-foreground"
                    aria-hidden
                />

                <p className="text-lg font-semibold">
                    Your cart is empty
                </p>

                <Button
                    nativeButton={false}
                    render={<Link href="/shop" />}
                >
                    Continue shopping
                </Button>
            </div>
        )
    }

    return (
        <form
            noValidate
            onSubmit={onSubmit}
            className="grid gap-8 lg:grid-cols-[1fr_380px] lg:items-start"
        >
            {/* Delivery details */}
            <Card className="gap-4 p-6">
                <h2 className="font-heading text-xl font-bold">
                    Delivery details
                </h2>

                {formError && (
                    <p
                        role="alert"
                        className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
                    >
                        {formError}
                    </p>
                )}

                <FieldGroup>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <TextField
                            control={form.control}
                            name="name"
                            label="Full name"
                            autoComplete="name"
                        />

                        <TextField
                            control={form.control}
                            name="phone"
                            label="Mobile number"
                            inputMode="tel"
                            autoComplete="tel-national"
                            placeholder="10-digit number"
                        />
                    </div>

                    <TextField
                        control={form.control}
                        name="email"
                        label="Email (optional)"
                        inputMode="email"
                        autoComplete="email"
                    />

                    <TextField
                        control={form.control}
                        name="line1"
                        label="Address"
                        autoComplete="address-line1"
                        placeholder="House no., street, area"
                    />

                    <TextField
                        control={form.control}
                        name="line2"
                        label="Landmark (optional)"
                        autoComplete="address-line2"
                    />

                    <div className="grid gap-4 sm:grid-cols-3">
                        <TextField
                            control={form.control}
                            name="city"
                            label="City"
                            autoComplete="address-level2"
                        />

                        <TextField
                            control={form.control}
                            name="state"
                            label="State"
                            autoComplete="address-level1"
                        />

                        <TextField
                            control={form.control}
                            name="pincode"
                            label="Pincode"
                            inputMode="numeric"
                            autoComplete="postal-code"
                        />
                    </div>

                    <Controller
                        name="notes"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="notes">
                                    Order notes (optional)
                                </FieldLabel>

                                <Textarea
                                    {...field}
                                    value={field.value ?? ""}
                                    id="notes"
                                    rows={3}
                                    aria-invalid={fieldState.invalid}
                                />

                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />
                </FieldGroup>
            </Card>

            {/* Order summary */}
            <Card className="gap-4 p-6 lg:sticky lg:top-24">
                <h2 className="font-heading text-xl font-bold">
                    Order summary
                </h2>

                <ul className="flex flex-col gap-3 text-sm">
                    {items.map((item) => (
                        <li
                            key={item.key}
                            className="flex justify-between gap-3"
                        >
                            <span className="min-w-0">
                                <span className="block truncate font-medium">
                                    {item.name}
                                </span>

                                <span className="text-muted-foreground">
                                    {item.size ? `${item.size} · ` : ""}
                                    Qty {item.qty}
                                </span>
                            </span>

                            <span className="shrink-0 font-medium">
                                {formatPrice(item.price * item.qty)}
                            </span>
                        </li>
                    ))}
                </ul>

                <div className="flex items-baseline justify-between border-t pt-4">
                    <span className="font-semibold">
                        Total
                    </span>

                    <span className="font-heading text-2xl font-bold">
                        {formatPrice(subtotal)}
                    </span>
                </div>

                <p className="text-sm text-muted-foreground">
                    No payment is taken now. We&apos;ll contact you to
                    confirm your order.
                </p>

                <Button
                    type="submit"
                    size="lg"
                    className="h-12 w-full"
                    disabled={isSubmitting}
                >
                    {isSubmitting ? "Placing order…" : "Place order"}
                </Button>

                <Button
                    type="button"
                    variant="ghost"
                    nativeButton={false}
                    render={<Link href="/cart" />}
                >
                    Back to cart
                </Button>
            </Card>
        </form>
    )
}
