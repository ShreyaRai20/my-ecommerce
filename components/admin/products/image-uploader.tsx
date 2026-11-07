"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { ImageIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useUploadThing } from "@/lib/uploadthing"

export type UploadedImage = { url: string; key: string }

const MAX_IMAGES = 8

export function ImageUploader({
    value,
    onChange,
    onUploadingChange,
}: {
    value: UploadedImage[]
    onChange: (images: UploadedImage[]) => void
    onUploadingChange?: (uploading: boolean) => void
}) {
    const inputRef = useRef<HTMLInputElement>(null)
    const [dragging, setDragging] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const { startUpload, isUploading } = useUploadThing("productImage", {
        onUploadError: (e) => setError(e.message),
    })

    // Tell the form while an upload is running, so it can disable Save.
    useEffect(() => {
        onUploadingChange?.(isUploading)
    }, [isUploading, onUploadingChange])

    async function upload(files: File[]) {
        setError(null)
        const room = MAX_IMAGES - value.length
        if (room <= 0) {
            setError(`You can add up to ${MAX_IMAGES} images.`)
            return
        }
        const picked = files.filter((f) => f.type.startsWith("image/")).slice(0, room)
        if (!picked.length) {
            setError("Choose image files (JPG, PNG or WebP).")
            return
        }
        const res = await startUpload(picked)
        if (res) {
            onChange([...value, ...res.map((f) => ({ url: f.serverData.url, key: f.serverData.key }))])
        }
    }

    function makeMain(index: number) {
        const next = [...value]
        const [img] = next.splice(index, 1)
        onChange([img, ...next])
    }

    function remove(index: number) {
        onChange(value.filter((_, i) => i !== index))
    }

    return (
        <div className="flex flex-col gap-4">
            <div
                role="button"
                tabIndex={0}
                aria-label="Add images"
                aria-disabled={isUploading}
                onClick={() => !isUploading && inputRef.current?.click()}
                onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === " ") && !isUploading) {
                        e.preventDefault()
                        inputRef.current?.click()
                    }
                }}
                onDragOver={(e) => {
                    e.preventDefault()
                    setDragging(true)
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault()
                    setDragging(false)
                    if (!isUploading) void upload(Array.from(e.dataTransfer.files))
                }}
                className={cn(
                    "flex min-h-32 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed bg-accent px-4 py-6 text-center transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
                    dragging && "border-primary bg-primary/10",
                    isUploading && "cursor-wait opacity-70",
                )}
            >
                <p className="text-sm font-semibold">
                    {isUploading ? "Uploading…" : "Drag images here or browse"}
                </p>
                <p className="text-sm text-muted-foreground">First image is the main one</p>
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    tabIndex={-1}
                    onChange={(e) => {
                        const files = Array.from(e.target.files ?? [])
                        e.target.value = "" // lets the same file be picked again
                        void upload(files)
                    }}
                />
            </div>

            {error && (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}

            <div className="grid grid-cols-4 gap-3">
                {value.length === 0
                    ? Array.from({ length: 4 }).map((_, i) => (
                        <div
                            key={i}
                            className="flex aspect-square items-center justify-center rounded-lg bg-accent text-primary/60"
                        >
                            <ImageIcon className="size-6" aria-hidden />
                        </div>
                    ))
                    : value.map((img, i) => (
                        <div key={img.key} className="relative aspect-square overflow-hidden rounded-lg border bg-accent">
                            <Image
                                src={img.url}
                                alt={`Product image ${i + 1}`}
                                fill
                                sizes="120px"
                                className="object-cover"
                            />
                            {i === 0 && (
                                <span className="absolute left-1 top-1 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
                                    Main
                                </span>
                            )}
                            <Button
                                type="button"
                                variant="secondary"
                                size="icon"
                                className="absolute right-1 top-1 size-6 rounded-full"
                                aria-label={`Remove image ${i + 1}`}
                                disabled={isUploading}
                                onClick={() => remove(i)}
                            >
                                ×
                            </Button>
                            {i > 0 && (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    className="absolute inset-x-1 bottom-1 h-6 px-1 text-[11px]"
                                    disabled={isUploading}
                                    onClick={() => makeMain(i)}
                                >
                                    Make main
                                </Button>
                            )}
                        </div>
                    ))}
            </div>
        </div>
    )
}