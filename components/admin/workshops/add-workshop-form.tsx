"use client"

import { useEffect, useState, useTransition } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useFieldArray, useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus, X } from "lucide-react"
import { UploadDropzone } from "@uploadthing/react"

import type { OurFileRouter } from "@/app/api/uploadthing/core"
import {
    createWorkshopAction,
    updateWorkshopAction,
} from "@/app/(admin)/admin/workshops/actions"
import { workshopSchema, type WorkshopInput } from "@/lib/zod/workshop"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

function slugify(s: string) {
    return s
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="rounded-xl border bg-card p-5">
            <h2 className="mb-4 font-serif text-base font-semibold">{title}</h2>
            <div className="space-y-4">{children}</div>
        </section>
    )
}

function Field({
    label,
    error,
    hint,
    children,
}: {
    label: string
    error?: string
    hint?: string
    children: React.ReactNode
}) {
    return (
        <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">{label}</Label>
            {children}
            {error ? (
                <p className="text-xs text-destructive">{error}</p>
            ) : hint ? (
                <p className="text-xs text-muted-foreground">{hint}</p>
            ) : null}
        </div>
    )
}

function Seg({
    active,
    onClick,
    children,
}: {
    active: boolean
    onClick: () => void
    children: React.ReactNode
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background text-muted-foreground hover:text-foreground",
            )}
        >
            {children}
        </button>
    )
}

export function WorkshopForm({
    workshop,
}: {
    workshop?: { id: string; values: WorkshopInput }
}) {
    const router = useRouter()
    const isEdit = !!workshop
    const [pending, startTransition] = useTransition()
    const [serverError, setServerError] = useState<string | null>(null)
    const [uploadError, setUploadError] = useState<string | null>(null)

    const form = useForm<WorkshopInput>({
        resolver: zodResolver(workshopSchema),
        defaultValues: workshop?.values ?? {
            title: "",
            slug: "",
            shortDescription: "",
            description: "",
            status: "DRAFT",
            coverUrl: null,
            coverKey: null,
            datesAnnounced: true,
            days: [{ date: "", start: "10:00", end: "18:00" }],
            datesNote: "",
            format: "ONLINE",
            venue: "",
            seats: 15,
            fee: 0,
            details: [
                { label: "", value: "" },
                { label: "", value: "" },
            ],
        },
    })

    const {
        register,
        control,
        setValue,
        handleSubmit,
        formState: { errors, dirtyFields },
    } = form

    const days = useFieldArray({ control, name: "days" })
    const details = useFieldArray({ control, name: "details" })

    const title = useWatch({ control, name: "title" })
    const status = useWatch({ control, name: "status" })
    const format = useWatch({ control, name: "format" })
    const datesAnnounced = useWatch({ control, name: "datesAnnounced" })
    const coverUrl = useWatch({ control, name: "coverUrl" })

    // Slug follows the title until the admin edits it by hand (add mode only).
    const slugEdited = !!dirtyFields.slug
    useEffect(() => {
        if (!slugEdited && !isEdit) setValue("slug", slugify(title ?? ""))
    }, [title, slugEdited, isEdit, setValue])

    function submitAs(next: "DRAFT" | "PUBLISHED") {
        setServerError(null)
        setValue("status", next)
        handleSubmit(
            (values) => {
                startTransition(async () => {
                    try {
                        const res = workshop
                            ? await updateWorkshopAction(workshop.id, values)
                            : await createWorkshopAction(values)
                        if (!res.ok) {
                            if (res.field === "slug") form.setError("slug", { message: res.error })
                            else setServerError(res.error)
                            return
                        }
                        router.push("/admin/workshops")
                        router.refresh()
                    } catch (e) {
                        console.error(e)
                        setServerError(e instanceof Error ? e.message : "Something went wrong saving.")
                    }
                })
            },
            (errs) => {
                console.log("Form invalid:", errs)
                setServerError("Some fields need attention. Check the red messages below.")
            },
        )()
    }

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault()
                submitAs("DRAFT")
            }}
            className="space-y-6"
        >
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h1 className="font-serif text-2xl font-semibold">
                        {isEdit ? "Edit workshop" : "Add workshop"}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {isEdit
                            ? "Update the details, then save as a draft or publish."
                            : "Fill in the details, then save as a draft or publish."}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        nativeButton={false}
                        render={<Link href="/admin/workshops" />}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={pending}
                        onClick={() => submitAs("DRAFT")}
                    >
                        Save draft
                    </Button>
                    <Button type="button" disabled={pending} onClick={() => submitAs("PUBLISHED")}>
                        {pending ? "Saving…" : "Publish"}
                    </Button>
                </div>
            </div>

            {serverError && (
                <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {serverError}
                </p>
            )}

            <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
                {/* LEFT */}
                <div className="space-y-6">
                    <Card title="Basic info">
                        <Field label="Title" error={errors.title?.message}>
                            <Input placeholder="Hypnotherapy Level 1" {...register("title")} />
                        </Field>
                        <Field label="Slug" error={errors.slug?.message} hint="Used in the workshop link">
                            <Input placeholder="hypnotherapy-level-1" {...register("slug")} />
                        </Field>
                        <Field
                            label="Short description"
                            error={errors.shortDescription?.message}
                            hint="One line shown on the workshop card"
                        >
                            <Input
                                placeholder="A short line for the list page"
                                {...register("shortDescription")}
                            />
                        </Field>
                        <Field label="Full description" error={errors.description?.message}>
                            <Textarea
                                rows={6}
                                placeholder="What the workshop covers and who it is for"
                                {...register("description")}
                            />
                        </Field>
                    </Card>

                    <Card title="Dates">
                        <div className="flex gap-2">
                            <Seg active={datesAnnounced} onClick={() => setValue("datesAnnounced", true)}>
                                I have dates
                            </Seg>
                            <Seg active={!datesAnnounced} onClick={() => setValue("datesAnnounced", false)}>
                                Open to be announced
                            </Seg>
                        </div>

                        {datesAnnounced && (
                            <div className="space-y-2">
                                <div className="grid grid-cols-[1fr_110px_110px_32px] gap-2 text-xs text-muted-foreground">
                                    <span>Date</span>
                                    <span>From</span>
                                    <span>To (IST)</span>
                                    <span />
                                </div>

                                {days.fields.map((f, i) => (
                                    <div key={f.id}>
                                        <div className="grid grid-cols-[1fr_110px_110px_32px] items-center gap-2">
                                            <Input type="date" {...register(`days.${i}.date`)} />
                                            <Input type="time" {...register(`days.${i}.start`)} />
                                            <Input type="time" {...register(`days.${i}.end`)} />
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label="Remove day"
                                                onClick={() => days.remove(i)}
                                            >
                                                <X className="size-4" />
                                            </Button>
                                        </div>
                                        {(errors.days?.[i]?.date ||
                                            errors.days?.[i]?.start ||
                                            errors.days?.[i]?.end) && (
                                                <p className="mt-1 text-xs text-destructive">
                                                    {errors.days[i]?.date?.message ??
                                                        errors.days[i]?.start?.message ??
                                                        errors.days[i]?.end?.message}
                                                </p>
                                            )}
                                    </div>
                                ))}

                                {errors.days?.message && (
                                    <p className="text-xs text-destructive">{errors.days.message}</p>
                                )}

                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => days.append({ date: "", start: "10:00", end: "18:00" })}
                                >
                                    <Plus className="mr-1 size-4" /> Add day
                                </Button>
                            </div>
                        )}

                        <Field
                            label={datesAnnounced ? "Note shown with the dates (optional)" : "Note shown instead of dates"}
                            error={errors.datesNote?.message}
                        >
                            <Input
                                placeholder="March 2027, dates to be announced"
                                {...register("datesNote")}
                            />
                        </Field>
                    </Card>

                    <Card title="Details">
                        <div className="space-y-2">
                            {details.fields.map((f, i) => (
                                <div key={f.id} className="grid grid-cols-[1fr_1fr_32px] items-center gap-2">
                                    <Input placeholder="Level" {...register(`details.${i}.label`)} />
                                    <Input placeholder="Beginner" {...register(`details.${i}.value`)} />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Remove detail"
                                        onClick={() => details.remove(i)}
                                    >
                                        <X className="size-4" />
                                    </Button>
                                </div>
                            ))}
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => details.append({ label: "", value: "" })}
                            >
                                <Plus className="mr-1 size-4" /> Add detail
                            </Button>
                        </div>
                    </Card>
                </div>

                {/* RIGHT */}
                <div className="space-y-6">
                    <Card title="Status">
                        <div className="flex gap-2">
                            <Seg active={status === "DRAFT"} onClick={() => setValue("status", "DRAFT")}>
                                Draft
                            </Seg>
                            <Seg
                                active={status === "PUBLISHED"}
                                onClick={() => setValue("status", "PUBLISHED")}
                            >
                                Published
                            </Seg>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            Drafts are hidden from the store. The buttons at the top also set this.
                        </p>
                    </Card>

                    <Card title="Cover image">
                        {coverUrl ? (
                            <div className="space-y-2">
                                <div className="relative aspect-[4/3] overflow-hidden rounded-lg border">
                                    <Image src={coverUrl} alt="Cover" fill className="object-cover" sizes="340px" />
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        setValue("coverUrl", null)
                                        setValue("coverKey", null)
                                    }}
                                >
                                    Remove image
                                </Button>
                            </div>
                        ) : (
                            <UploadDropzone<OurFileRouter, "workshopCover">
                                endpoint="workshopCover"
                                onClientUploadComplete={(res) => {
                                    const file = res[0]
                                    if (!file) return
                                    setUploadError(null)
                                    setValue("coverUrl", file.ufsUrl)
                                    setValue("coverKey", file.key)
                                }}
                                onUploadError={(e) => setUploadError(e.message)}
                            />
                        )}
                        {uploadError && <p className="text-xs text-destructive">{uploadError}</p>}
                    </Card>

                    <Card title="Format and venue">
                        <div className="flex gap-2">
                            <Seg active={format === "ONLINE"} onClick={() => setValue("format", "ONLINE")}>
                                Online
                            </Seg>
                            <Seg active={format === "IN_PERSON"} onClick={() => setValue("format", "IN_PERSON")}>
                                In person
                            </Seg>
                        </div>
                        <Field
                            label={format === "ONLINE" ? "Joining details" : "Venue address"}
                            error={errors.venue?.message}
                            hint={format === "ONLINE" ? "Shown to registered people only" : undefined}
                        >
                            <Input
                                placeholder={format === "ONLINE" ? "Zoom link or instructions" : "Address, city"}
                                {...register("venue")}
                            />
                        </Field>
                    </Card>

                    <Card title="Seats and fee">
                        <div className="grid grid-cols-2 gap-3">
                            <Field label="Total seats" error={errors.seats?.message}>
                                <Input type="number" min={1} {...register("seats", { valueAsNumber: true })} />
                            </Field>
                            <Field label="Fee (₹)" error={errors.fee?.message} hint="0 = free">
                                <Input
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    {...register("fee", { valueAsNumber: true })}
                                />
                            </Field>
                        </div>
                    </Card>
                </div>
            </div>
        </form>
    )
}