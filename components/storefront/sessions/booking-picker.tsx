// components/storefront/sessions/booking-picker.tsx
"use client"

import { useEffect, useMemo, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useClerk } from "@clerk/nextjs"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm, type Control } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card } from "@/components/ui/card"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type { Slot, SlotMode } from "@/lib/slots"
import { contactSchema, type ContactValues } from "@/lib/zod/booking"
import { createBookingAction } from "@/app/(store)/sessions/actions"
import { cancelNotice } from "@/lib/constants/bookings"

type Mode = SlotMode

type Option = {
    id: string
    durationMinutes: number
    price: number | null
}

const inr = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
})

const feeText = (paise: number | null) =>
    paise == null ? "Contact for fee" : inr.format(paise / 100)

// The calendar works in the browser's date.
// We treat each day as the IST calendar day.
const keyOf = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`

const dateOf = (key: string) => {
    const [y, m, d] = key.split("-").map(Number)
    return new Date(y, m - 1, d)
}

const dayLabel = (key: string) =>
    new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
    }).format(dateOf(key))

const whenLabel = (iso: string) =>
    new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata",
    }).format(new Date(iso))

function Choice({
    active,
    onClick,
    children,
}: {
    active: boolean
    onClick: () => void
    children: React.ReactNode
}) {
    return (
        <Button
            type="button"
            variant="outline"
            aria-pressed={active}
            className={cn(
                "h-11",
                active && "border-primary bg-primary/10 text-primary"
            )}
            onClick={onClick}
        >
            {children}
        </Button>
    )
}

function ContactField({
    control,
    name,
    label,
    type = "text",
    autoComplete,
}: {
    control: Control<ContactValues>
    name: "name" | "email" | "phone"
    label: string
    type?: string
    autoComplete?: string
}) {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={name}>
                        {label}
                    </FieldLabel>

                    <Input
                        {...field}
                        id={name}
                        type={type}
                        autoComplete={autoComplete}
                        className="h-11"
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

export function BookingPicker({
    title,
    shortDescription,
    description,
    serviceMode,
    options,
    slotsByOption,
    signedIn,
    defaults,
}: {
    title: string
    shortDescription: string
    description: string
    serviceMode: "IN_PERSON" | "ONLINE" | "BOTH"
    options: Option[]
    slotsByOption: Record<
        string,
        Record<Mode, Record<string, Slot[]>>
    >
    signedIn: boolean
    defaults: {
        name: string
        email: string
        phone: string
    }
}) {
    const router = useRouter()
    const { redirectToSignIn } = useClerk()

    const [pending, startTransition] = useTransition()

    const [optionId, setOptionId] = useState(options[0].id)

    const [mode, setMode] = useState<Mode>(
        serviceMode === "ONLINE" ? "ONLINE" : "IN_PERSON"
    )

    const [dateKey, setDateKey] = useState<string>()
    const [slot, setSlot] = useState<Slot>()
    const [error, setError] = useState<string | null>(null)

    const [done, setDone] = useState<{ startsAt: string } | null>(null)

    // Changing this remounts the calendar, which clears its internal focus ring and month.
    const [calendarKey, setCalendarKey] = useState(0)

    const option = options.find((o) => o.id === optionId) ?? options[0]

    // Get slots for the selected session length AND format.
    const slotsByDate = slotsByOption[option.id]?.[mode] ?? {}

    const availableKeys = useMemo(
        () => new Set(Object.keys(slotsByDate)),
        [slotsByDate]
    )

    const firstKey = useMemo(
        () => [...availableKeys].sort()[0],
        [availableKeys]
    )

    const daySlots = dateKey
        ? (slotsByDate[dateKey] ?? [])
        : []

    const form = useForm<ContactValues>({
        resolver: zodResolver(contactSchema),
        defaultValues: { ...defaults, notes: "" },
        mode: "onTouched",
    })

    // Next keeps a page's state alive when you navigate away and come back, so without this the
    // "You're booked" card (and the old day/time) would still be showing. This cleanup runs when
    // you leave the page, so returning shows a fresh form, the same as a reload.
    useEffect(() => {
        return () => {
            setDone(null)
            setSlot(undefined)
            setDateKey(undefined)
            setError(null)
            setOptionId(options[0].id)
            setMode(serviceMode === "ONLINE" ? "ONLINE" : "IN_PERSON")
            setCalendarKey((k) => k + 1)
            form.reset({ ...defaults, notes: "" }) // back to the starting values, including phone
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Reset day and time when session length changes.
    function chooseOption(id: string) {
        setOptionId(id)
        setDateKey(undefined)
        setSlot(undefined)
        setError(null)
    }

    // Reset day and time when session format changes.
    function chooseMode(m: Mode) {
        setMode(m)
        setDateKey(undefined)
        setSlot(undefined)
        setError(null)
    }

    const onSubmit = form.handleSubmit((contact) => {
        if (!slot) {
            setError("Pick a day and time first.")
            return
        }

        setError(null)

        startTransition(async () => {
            const res = await createBookingAction({
                ...contact,
                optionId: option.id,
                mode,
                startsAt: slot.startsAt,
            })

            if (!res.ok) {
                setError(res.error)

                if (res.code === "TAKEN") {
                    setSlot(undefined)
                }

                router.refresh()
                return
            }

            setDone({ startsAt: res.startsAt })
            router.refresh() // reload open times so the slot you just booked disappears
        })
    })

    return (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">

            {/* Left: choose */}
            <Card className="gap-6 p-6">

                <header>
                    <h1 className="font-heading text-4xl font-bold tracking-tight">
                        {title}
                    </h1>

                    {shortDescription && (
                        <p className="mt-1 text-muted-foreground">
                            {shortDescription}
                        </p>
                    )}

                    {description && (
                        <p className="mt-3 text-sm text-muted-foreground">
                            {description}
                        </p>
                    )}
                </header>

                {/* Session length */}
                <section
                    aria-labelledby="length-heading"
                    className="flex flex-col gap-3"
                >
                    <h2
                        id="length-heading"
                        className="font-heading text-xl font-bold"
                    >
                        Session length
                    </h2>

                    <div className="flex flex-wrap gap-2">
                        {options.map((o) => (
                            <Choice
                                key={o.id}
                                active={o.id === option.id}
                                onClick={() => chooseOption(o.id)}
                            >
                                {o.durationMinutes} min · {feeText(o.price)}
                            </Choice>
                        ))}
                    </div>
                </section>

                {/* Where */}
                <section
                    aria-labelledby="where-heading"
                    className="flex flex-col gap-3"
                >
                    <h2
                        id="where-heading"
                        className="font-heading text-xl font-bold"
                    >
                        Where
                    </h2>

                    {serviceMode === "BOTH" ? (
                        <div className="flex flex-wrap gap-2">
                            <Choice
                                active={mode === "IN_PERSON"}
                                onClick={() => chooseMode("IN_PERSON")}
                            >
                                In person
                            </Choice>

                            <Choice
                                active={mode === "ONLINE"}
                                onClick={() => chooseMode("ONLINE")}
                            >
                                Online
                            </Choice>
                        </div>
                    ) : (
                        <p className="text-muted-foreground">
                            {serviceMode === "ONLINE"
                                ? "Online only"
                                : "In person only"}
                        </p>
                    )}
                </section>

                {/* Pick a day */}
                <section
                    aria-labelledby="day-heading"
                    className="flex flex-col gap-3"
                >
                    <h2
                        id="day-heading"
                        className="font-heading text-xl font-bold"
                    >
                        Pick a day
                    </h2>

                    {availableKeys.size === 0 ? (
                        <p className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">
                            {serviceMode === "BOTH"
                                ? `No open times for ${mode === "ONLINE"
                                    ? "online"
                                    : "in-person"
                                } sessions right now. Try the other option or check back soon.`
                                : "No open times right now. Please check back soon."}
                        </p>
                    ) : (
                        <Calendar
                            key={calendarKey}
                            mode="single"
                            selected={
                                dateKey
                                    ? dateOf(dateKey)
                                    : undefined
                            }
                            defaultMonth={
                                firstKey
                                    ? dateOf(firstKey)
                                    : undefined
                            }
                            onSelect={(d) => {
                                if (!d) return

                                setDateKey(keyOf(d))
                                setSlot(undefined)
                                setError(null)
                            }}
                            disabled={(d) =>
                                !availableKeys.has(keyOf(d))
                            }
                            className="w-fit rounded-xl border"
                        />
                    )}
                </section>

                {/* Pick a time */}
                {dateKey && (
                    <section
                        aria-labelledby="time-heading"
                        className="flex flex-col gap-3"
                    >
                        <h2
                            id="time-heading"
                            className="font-heading text-xl font-bold"
                        >
                            Pick a time{" "}
                            <span className="text-base font-normal text-muted-foreground">
                                · {dayLabel(dateKey)}
                            </span>
                        </h2>

                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                            {daySlots.map((s) => (
                                <Choice
                                    key={s.startsAt}
                                    active={slot?.startsAt === s.startsAt}
                                    onClick={() => setSlot(s)}
                                >
                                    {s.label}
                                </Choice>
                            ))}
                        </div>

                        <p className="text-sm text-muted-foreground">
                            Times are shown in India Standard Time.
                        </p>
                    </section>
                )}
            </Card>

            {/* Right: summary and details */}
            <Card className="gap-5 p-6 lg:sticky lg:top-24">

                {done ? (
                    <div className="flex flex-col gap-3">
                        <h2 className="font-heading text-2xl font-bold">
                            You&apos;re booked
                        </h2>

                        <p>
                            {title} ({option.durationMinutes} min,{" "}
                            {mode === "ONLINE" ? "online" : "in person"})
                        </p>

                        <p className="font-semibold">
                            {whenLabel(done.startsAt)} IST
                        </p>

                        <p className="text-sm text-muted-foreground">
                            You can cancel from My bookings up to{" "}
                            {cancelNotice()} before it starts.
                        </p>

                        <Button
                            nativeButton={false}
                            render={<Link href="/bookings" />}
                        >
                            View my bookings
                        </Button>

                        <Button
                            variant="outline"
                            nativeButton={false}
                            render={<Link href="/sessions" />}
                        >
                            Back to sessions
                        </Button>
                    </div>
                ) : (
                    <>
                        <h2 className="font-heading text-xl font-bold">
                            Your booking
                        </h2>

                        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                            <dt className="text-muted-foreground">
                                Session
                            </dt>
                            <dd className="font-semibold">{title}</dd>

                            <dt className="text-muted-foreground">
                                Length
                            </dt>
                            <dd className="font-semibold">
                                {option.durationMinutes} min
                            </dd>

                            <dt className="text-muted-foreground">
                                Fee
                            </dt>
                            <dd className="font-semibold">
                                {feeText(option.price)}
                            </dd>

                            <dt className="text-muted-foreground">
                                Where
                            </dt>
                            <dd className="font-semibold">
                                {mode === "ONLINE" ? "Online" : "In person"}
                            </dd>

                            <dt className="text-muted-foreground">
                                When
                            </dt>
                            <dd className="font-semibold">
                                {slot
                                    ? `${whenLabel(slot.startsAt)} IST`
                                    : "Pick a day and time"}
                            </dd>
                        </dl>

                        {!signedIn ? (
                            <div className="flex flex-col gap-3 rounded-xl border bg-accent p-4">
                                <p className="text-sm">
                                    Sign in to confirm your booking.
                                </p>

                                <Button
                                    type="button"
                                    onClick={() =>
                                        redirectToSignIn({
                                            redirectUrl: window.location.href,
                                        })
                                    }
                                >
                                    Sign in to book
                                </Button>
                            </div>
                        ) : (
                            <form
                                noValidate
                                onSubmit={onSubmit}
                                className="flex flex-col gap-4"
                            >
                                <ContactField
                                    control={form.control}
                                    name="name"
                                    label="Name"
                                    autoComplete="name"
                                />

                                <ContactField
                                    control={form.control}
                                    name="email"
                                    label="Email"
                                    type="email"
                                    autoComplete="email"
                                />

                                <ContactField
                                    control={form.control}
                                    name="phone"
                                    label="Phone"
                                    type="tel"
                                    autoComplete="tel"
                                />

                                <Controller
                                    name="notes"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="notes">
                                                Anything she should know? (optional)
                                            </FieldLabel>

                                            <Textarea
                                                {...field}
                                                id="notes"
                                                rows={3}
                                                aria-invalid={fieldState.invalid}
                                            />

                                            {fieldState.invalid && (
                                                <FieldError
                                                    errors={[fieldState.error]}
                                                />
                                            )}
                                        </Field>
                                    )}
                                />

                                {error && (
                                    <p
                                        role="alert"
                                        className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
                                    >
                                        {error}
                                    </p>
                                )}

                                <p className="text-sm text-muted-foreground">
                                    You can cancel from My bookings up to{" "}
                                    {cancelNotice()} before your session starts.
                                </p>

                                <Button
                                    type="submit"
                                    disabled={pending || !slot}
                                    className="h-11"
                                >
                                    {pending ? "Booking…" : "Book session"}
                                </Button>
                            </form>
                        )}
                    </>
                )}
            </Card>
        </div>
    )
}