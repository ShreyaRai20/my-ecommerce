"use client"

import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

type Props<T extends FieldValues> = {
    control: Control<T>
    name: FieldPath<T>
    label: string
    description?: string
    step?: string // "1" for whole numbers, "0.01" for prices
    inputMode?: "numeric" | "decimal"
}

// A number input wired to React Hook Form. Empty box = undefined, otherwise a real number.
export default function NumberField<T extends FieldValues>({
    control,
    name,
    label,
    description,
    step = "1",
    inputMode = "numeric",
}: Props<T>) {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={name}>{label}</FieldLabel>
                    <Input
                        id={name}
                        name={field.name}
                        ref={field.ref}
                        onBlur={field.onBlur}
                        type="number"
                        min={0}
                        step={step}
                        inputMode={inputMode}
                        className="h-11"
                        aria-invalid={fieldState.invalid}
                        value={(field.value as number | undefined) ?? ""}
                        onChange={(e) => field.onChange(e.target.value === "" ? undefined : e.target.valueAsNumber)}
                        onWheel={(e) => e.currentTarget.blur()} // stop the mouse wheel changing the number by accident
                    />
                    {description && !fieldState.invalid && <FieldDescription>{description}</FieldDescription>}
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
            )}
        />
    )
}