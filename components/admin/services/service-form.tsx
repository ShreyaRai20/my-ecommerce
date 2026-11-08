
"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useFieldArray, useForm } from "react-hook-form"
import { Plus, Trash2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { saveServiceAction } from "@/app/(admin)/admin/services/actions"
import { slugify } from "@/lib/slugify"
import { type ServiceFormValues, serviceSchema } from "@/lib/zod/service"
import { useState, Suspense } from "react"

const selectClass =
    "h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring aria-invalid:border-destructive"

type Props = {
    id?: string
    defaultValues?: ServiceFormValues
}

export default function ServiceForm({ id, defaultValues }: Props) {
    const router = useRouter()
    const [formError, setFormError] = useState<string | null>(null)
    const isEdit = Boolean(id)

    const form = useForm<ServiceFormValues>({
        resolver: zodResolver(serviceSchema),
        defaultValues: defaultValues ?? {
            title: "",
            slug: "",
            shortDescription: "",
            description: "",
            mode: "BOTH",
            active: true,
            options: [
                {
                    durationMinutes: 40,
                    price: undefined,
                },
            ],
        },
        mode: "onTouched",
    })

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: "options",
    })

    const { isSubmitting } = form.formState

    const onSubmit = form.handleSubmit(async (values) => {
        setFormError(null)

        const res = await saveServiceAction(id ?? null, values)

        if (!res.ok) {
            if (res.field === "slug") {
                form.setError("slug", { message: res.error })
            } else {
                setFormError(res.error)
            }
            return
        }

        router.push("/admin/services")
        router.refresh()
    })

    return (
        <form noValidate onSubmit={onSubmit} className="max-w-3xl">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-heading text-4xl font-bold tracking-tight">
                        {isEdit ? "Edit session" : "Add session"}
                    </h1>
                    <p className="mt-1 text-muted-foreground">
                        What customers see when they book
                    </p>
                </div>

                <div className="flex gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        nativeButton={false}
                        render={<Link href="/admin/services" />}
                    >
                        Cancel
                    </Button>

                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? "Saving…" : "Save"}
                    </Button>
                </div>
            </div>

            {formError && (
                <p
                    role="alert"
                    className="mb-6 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive"
                >
                    {formError}
                </p>
            )}

            <Card className="gap-6 p-6">
                <FieldGroup>
                    <Controller
                        name="title"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="title">Session name</FieldLabel>
                                <Input
                                    {...field}
                                    id="title"
                                    className="h-11"
                                    aria-invalid={fieldState.invalid}
                                    onChange={(e) => {
                                        field.onChange(e)

                                        if (!isEdit && !form.formState.dirtyFields.slug) {
                                            form.setValue(
                                                "slug",
                                                slugify(e.target.value),
                                                { shouldValidate: form.formState.isSubmitted }
                                            )
                                        }
                                    }}
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    <Controller
                        name="slug"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="slug">Slug</FieldLabel>
                                <Input
                                    {...field}
                                    id="slug"
                                    className="h-11"
                                    aria-invalid={fieldState.invalid}
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    <Controller
                        name="shortDescription"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="shortDescription">
                                    Short description
                                </FieldLabel>
                                <Input
                                    {...field}
                                    id="shortDescription"
                                    className="h-11"
                                    aria-invalid={fieldState.invalid}
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    <Controller
                        name="description"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="description">
                                    Full description
                                </FieldLabel>
                                <Textarea
                                    {...field}
                                    id="description"
                                    rows={6}
                                    aria-invalid={fieldState.invalid}
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    {/* Session options */}
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className="font-semibold">Session options</h3>
                                <p className="text-sm text-muted-foreground">
                                    Add different durations and fees customers can choose from.
                                </p>
                            </div>

                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    append({
                                        durationMinutes: 40,
                                        price: undefined,
                                    })
                                }
                            >
                                <Plus className="mr-1 size-4" />
                                Add option
                            </Button>
                        </div>

                        {fields.map((item, index) => (
                            <div
                                key={item.id}
                                className="grid gap-4 rounded-lg border p-4 sm:grid-cols-[1fr_1fr_auto]"
                            >
                                <Controller
                                    name={`options.${index}.durationMinutes`}
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel>
                                                Duration (minutes)
                                            </FieldLabel>
                                            <Input
                                                type="number"
                                                min="1"
                                                step="1"
                                                className="h-11"
                                                value={field.value ?? ""}
                                                onChange={(e) =>
                                                    field.onChange(
                                                        e.target.value === ""
                                                            ? undefined
                                                            : Number(e.target.value)
                                                    )
                                                }
                                                aria-invalid={fieldState.invalid}
                                            />
                                            {fieldState.invalid && (
                                                <FieldError errors={[fieldState.error]} />
                                            )}
                                        </Field>
                                    )}
                                />

                                <Controller
                                    name={`options.${index}.price`}
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel>
                                                Fee (₹)
                                            </FieldLabel>
                                            <Input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                placeholder="Contact for fee"
                                                className="h-11"
                                                value={field.value ?? ""}
                                                onChange={(e) =>
                                                    field.onChange(
                                                        e.target.value === ""
                                                            ? undefined
                                                            : Number(e.target.value)
                                                    )
                                                }
                                                aria-invalid={fieldState.invalid}
                                            />
                                            {fieldState.invalid && (
                                                <FieldError errors={[fieldState.error]} />
                                            )}
                                        </Field>
                                    )}
                                />

                                <div className="flex items-end">
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        disabled={fields.length === 1}
                                        onClick={() => remove(index)}
                                        aria-label={`Remove option ${index + 1}`}
                                    >
                                        <Trash2 className="size-4 text-destructive" />
                                    </Button>
                                </div>
                            </div>
                        ))}

                        {form.formState.errors.options?.root && (
                            <p className="text-sm text-destructive">
                                {form.formState.errors.options.root.message}
                            </p>
                        )}
                    </div>

                    <Controller
                        name="mode"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="mode">
                                    Where it happens
                                </FieldLabel>
                                <select
                                    {...field}
                                    id="mode"
                                    className={selectClass}
                                    aria-invalid={fieldState.invalid}
                                >
                                    <option value="IN_PERSON">In person</option>
                                    <option value="ONLINE">Online</option>
                                    <option value="BOTH">In person or online</option>
                                </select>
                            </Field>
                        )}
                    />

                    <Controller
                        name="active"
                        control={form.control}
                        render={({ field }) => (
                            <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
                                <input
                                    type="checkbox"
                                    checked={field.value}
                                    onChange={(e) =>
                                        field.onChange(e.target.checked)
                                    }
                                    className="size-5 accent-primary"
                                />
                                Show on the website
                            </label>
                        )}
                    />
                </FieldGroup>
            </Card>
        </form>
    )
}
