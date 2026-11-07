"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useFieldArray, useForm, type Control } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { slugify } from "@/lib/slugify"
import { cn } from "@/lib/utils"
import { ProductFormValues, productSchema } from "@/lib/zod/product"
import NumberField from "./number-field"
import { createProductAction, updateProductAction } from "@/app/(admin)/admin/products/actions"
import { ImageUploader } from "./image-uploader"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"

const selectClass =
    "h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring aria-invalid:border-destructive"

type CategoryOption = { id: string; slug: string; title: string }

// A number cell for variant rows (price change, stock).
function VariantNumber({
    control,
    name,
    label,
    placeholder,
    step,
}: {
    control: Control<ProductFormValues>
    name: `variants.${number}.priceDelta` | `variants.${number}.stock`
    label: string
    placeholder?: string
    step?: string
}) {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={name} className="sr-only">
                        {label}
                    </FieldLabel>
                    <Input
                        id={name}
                        ref={field.ref}
                        type="number"
                        min={0}
                        step={step}
                        inputMode={step ? "decimal" : "numeric"}
                        placeholder={placeholder}
                        className="h-11"
                        value={field.value ?? ""}
                        onChange={(e) => field.onChange(e.target.value === "" ? undefined : Number(e.target.value))}
                        onBlur={field.onBlur}
                        aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
            )}
        />
    )
}

export default function ProductForm({
    categories,
    productId,
    initialValues,
}: {
    categories: CategoryOption[]
    productId?: string // set when editing
    initialValues?: ProductFormValues // set when editing
}) {
    const router = useRouter()
    const isEdit = !!productId
    const [formError, setFormError] = useState<string | null>(null)

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues: initialValues ?? {
            name: "",
            slug: "",
            description: "",
            category: "",
            status: "draft",
            featured: false,
            price: undefined,
            comparePrice: undefined,
            stock: undefined,
            lowStockThreshold: 5,
            variantLabel: "",
            variants: [],
            details: [],
            images: [],
        },
        mode: "onTouched", // show errors after the field is left, then update as you type
    })

    const [uploading, setUploading] = useState(false)

    const variants = useFieldArray({ control: form.control, name: "variants" })
    const details = useFieldArray({ control: form.control, name: "details" })

    const { isSubmitting } = form.formState
    const variantsError = form.formState.errors.variants?.root?.message ?? form.formState.errors.variants?.message
    const variantLabel = form.watch("variantLabel").trim()

    // Validate first, then save with that status, then go back to the products table.
    function submit(status: "draft" | "published") {
        setFormError(null)
        form.setValue("status", status)
        return form.handleSubmit(async (values) => {
            const res = isEdit
                ? await updateProductAction(productId, values)
                : await createProductAction(values)
            if (!res.ok) {
                if (res.field === "slug") form.setError("slug", { message: res.error })
                else setFormError(res.error)
                return
            }
            router.push("/admin/products")
        })()
    }

    return (
        <form noValidate onSubmit={(e) => e.preventDefault()}>
            {/* Header */}
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                    <h1 className="font-heading text-4xl font-bold tracking-tight">
                        {isEdit ? "Edit product" : "Add product"}
                    </h1>
                    <p className="mt-1 text-muted-foreground">
                        {isEdit ? "Update the details, then save" : "Fill in the details, then publish when ready"}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" nativeButton={false} render={<Link href="/admin/products" />}>
                        Cancel
                    </Button>
                    {isEdit ? (
                        // Edit mode: the Status card decides draft or published.
                        <Button type="button" disabled={isSubmitting || uploading} onClick={() => submit(form.getValues("status"))}>
                            {isSubmitting ? "Saving…" : "Save changes"}
                        </Button>
                    ) : (
                        <>
                            <Button type="button" variant="outline" disabled={isSubmitting || uploading} onClick={() => submit("draft")}>
                                {isSubmitting ? "Saving…" : "Save draft"}
                            </Button>
                            <Button type="button" disabled={isSubmitting || uploading} onClick={() => submit("published")}>
                                {isSubmitting ? "Saving…" : "Publish"}
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {formError && (
                <p role="alert" className="mb-6 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
                    {formError}
                </p>
            )}

            <div className="flex flex-wrap items-start gap-5">
                {/* Left column */}
                <div className="flex min-w-0 flex-[2_1_520px] flex-col gap-5">
                    <Card className="gap-4 p-6">
                        <h2 className="font-heading text-xl font-bold">Basic info</h2>
                        <FieldGroup>
                            <Controller
                                name="name"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor="name">Name</FieldLabel>
                                        <Input
                                            {...field}
                                            id="name"
                                            className="h-11"
                                            aria-invalid={fieldState.invalid}
                                            onChange={(e) => {
                                                field.onChange(e)
                                                // New products only: fill the slug until the owner edits it by hand.
                                                // When editing, the slug stays put so the product's URL doesn't change.
                                                if (!isEdit && !form.formState.dirtyFields.slug) {
                                                    form.setValue("slug", slugify(e.target.value), {
                                                        shouldValidate: form.formState.isSubmitted,
                                                    })
                                                }
                                            }}
                                        />
                                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="description"
                                control={form.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor="description">Description</FieldLabel>
                                        <Textarea {...field} id="description" rows={4} aria-invalid={fieldState.invalid} />
                                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                    </Field>
                                )}
                            />

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Controller
                                    name="category"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="category">Category</FieldLabel>
                                            <select {...field} id="category" className={selectClass} aria-invalid={fieldState.invalid}>
                                                <option value="">Choose a category</option>
                                                {categories.map((c) => (
                                                    <option key={c.id} value={c.slug}>
                                                        {c.title}
                                                    </option>
                                                ))}
                                            </select>
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
                                />

                                <Controller
                                    name="slug"
                                    control={form.control}
                                    render={({ field, fieldState }) => (
                                        <Field data-invalid={fieldState.invalid}>
                                            <FieldLabel htmlFor="slug">Slug</FieldLabel>
                                            <Input {...field} id="slug" className="h-11" aria-invalid={fieldState.invalid} />
                                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                        </Field>
                                    )}
                                />
                            </div>
                        </FieldGroup>
                    </Card>

                    <Card className="gap-4 p-6">
                        <h2 className="font-heading text-xl font-bold">Pricing and stock</h2>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <NumberField control={form.control} name="price" label="Price (₹)" step="0.01" inputMode="decimal" />
                            <NumberField
                                control={form.control}
                                name="comparePrice"
                                label="Compare-at price (₹)"
                                description="Optional. The old price, shown crossed out."
                                step="0.01"
                                inputMode="decimal"
                            />
                            {variants.fields.length === 0 ? (
                                <NumberField control={form.control} name="stock" label="Stock" />
                            ) : (
                                <p className="self-end pb-3 text-sm text-muted-foreground">Stock is tracked per variant below.</p>
                            )}
                            <NumberField
                                control={form.control}
                                name="lowStockThreshold"
                                label="Low stock alert at"
                                description="Shows “Only N left” below this number."
                            />
                        </div>
                    </Card>

                    <Card className="gap-4 p-6">
                        <h2 className="font-heading text-xl font-bold">
                            Variants{variantLabel ? `: ${variantLabel.toLowerCase()}` : ""}
                        </h2>

                        <Controller
                            name="variantLabel"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="variantLabel">Option name</FieldLabel>
                                    <Input
                                        {...field}
                                        id="variantLabel"
                                        className="h-11"
                                        placeholder="Bead size"
                                        aria-invalid={fieldState.invalid}
                                    />
                                    <FieldDescription>Optional. Only needed if customers pick a size, weight or type.</FieldDescription>
                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                            )}
                        />

                        {variants.fields.length > 0 && (
                            <div className="flex flex-col gap-3">
                                <div className="grid grid-cols-[1fr_1fr_1fr_44px] gap-3 text-sm font-medium">
                                    <span>Label</span>
                                    <span>Price change (₹)</span>
                                    <span>Stock</span>
                                    <span />
                                </div>
                                {variants.fields.map((item, i) => (
                                    <div key={item.id} className="grid grid-cols-[1fr_1fr_1fr_44px] items-start gap-3">
                                        <Controller
                                            name={`variants.${i}.label`}
                                            control={form.control}
                                            render={({ field, fieldState }) => (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <FieldLabel htmlFor={`variants.${i}.label`} className="sr-only">
                                                        Variant label
                                                    </FieldLabel>
                                                    <Input
                                                        {...field}
                                                        id={`variants.${i}.label`}
                                                        className="h-11"
                                                        placeholder="10 mm"
                                                        aria-invalid={fieldState.invalid}
                                                    />
                                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                                </Field>
                                            )}
                                        />
                                        <VariantNumber
                                            control={form.control}
                                            name={`variants.${i}.priceDelta`}
                                            label="Price change"
                                            placeholder="+ ₹0"
                                            step="0.01"
                                        />
                                        <VariantNumber control={form.control} name={`variants.${i}.stock`} label="Stock" />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="h-11"
                                            aria-label={`Remove variant ${i + 1}`}
                                            onClick={() => variants.remove(i)}
                                        >
                                            ×
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}

                        {variantsError && <p className="text-sm text-destructive">{variantsError}</p>}

                        <div>
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => variants.append({ label: "", priceDelta: 0, stock: 0 })}
                            >
                                + Add variant
                            </Button>
                        </div>
                    </Card>
                </div>

                {/* Right column */}
                <div className="flex min-w-0 flex-[1_1_320px] flex-col gap-5">
                    <Card className="gap-4 p-6">
                        <h2 className="font-heading text-xl font-bold">Status</h2>
                        <Controller
                            name="status"
                            control={form.control}
                            render={({ field }) => (
                                <div role="group" aria-label="Status" className="flex gap-2">
                                    {(["draft", "published"] as const).map((s) => (
                                        <Button
                                            key={s}
                                            type="button"
                                            variant="outline"
                                            aria-pressed={field.value === s}
                                            className={cn(field.value === s && "border-primary bg-primary/10 text-primary")}
                                            onClick={() => field.onChange(s)}
                                        >
                                            {s === "draft" ? "Draft" : "Published"}
                                        </Button>
                                    ))}
                                </div>
                            )}
                        />
                        <p className="text-sm text-muted-foreground">
                            {isEdit
                                ? "Drafts are only visible to admins."
                                : "Drafts are only visible to admins. “Save draft” and “Publish” above set this when you save."}
                        </p>

                        {/* Featured toggle */}
                        <div className="flex items-start justify-between gap-4 border-t pt-4">
                            <div>
                                <Label htmlFor="featured" className="font-semibold">
                                    Featured
                                </Label>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Show this product in “Featured products” on the home page.
                                </p>
                            </div>
                            <Controller
                                name="featured"
                                control={form.control}
                                render={({ field }) => (
                                    <Switch
                                        id="featured"
                                        checked={!!field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                )}
                            />
                        </div>
                    </Card>

                    <Card className="gap-4 p-6">
                        <h2 className="font-heading text-xl font-bold">Images</h2>
                        <Controller
                            name="images"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <ImageUploader value={field.value} onChange={field.onChange} onUploadingChange={setUploading} />
                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                </Field>
                            )}
                        />
                    </Card>

                    <Card className="gap-4 p-6">
                        <h2 className="font-heading text-xl font-bold">Product details</h2>

                        {details.fields.length > 0 && (
                            <div className="flex flex-col gap-3">
                                {details.fields.map((item, i) => (
                                    <div key={item.id} className="grid grid-cols-[1fr_1fr_44px] items-start gap-3">
                                        <Controller
                                            name={`details.${i}.label`}
                                            control={form.control}
                                            render={({ field, fieldState }) => (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <FieldLabel htmlFor={`details.${i}.label`} className="sr-only">
                                                        Detail name
                                                    </FieldLabel>
                                                    <Input
                                                        {...field}
                                                        id={`details.${i}.label`}
                                                        className="h-11"
                                                        placeholder="Material"
                                                        aria-invalid={fieldState.invalid}
                                                    />
                                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                                </Field>
                                            )}
                                        />
                                        <Controller
                                            name={`details.${i}.value`}
                                            control={form.control}
                                            render={({ field, fieldState }) => (
                                                <Field data-invalid={fieldState.invalid}>
                                                    <FieldLabel htmlFor={`details.${i}.value`} className="sr-only">
                                                        Detail value
                                                    </FieldLabel>
                                                    <Input
                                                        {...field}
                                                        id={`details.${i}.value`}
                                                        className="h-11"
                                                        placeholder="Rudraksh"
                                                        aria-invalid={fieldState.invalid}
                                                    />
                                                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                                                </Field>
                                            )}
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="h-11"
                                            aria-label={`Remove detail ${i + 1}`}
                                            onClick={() => details.remove(i)}
                                        >
                                            ×
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div>
                            <Button type="button" variant="ghost" onClick={() => details.append({ label: "", value: "" })}>
                                + Add detail
                            </Button>
                        </div>
                    </Card>
                </div>
            </div>
        </form>
    )
}