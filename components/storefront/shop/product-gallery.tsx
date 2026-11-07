"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import Image from "next/image"

// Placeholder bead-ring art, same look as the design. Replace with <Image> later.
function BeadsArt({ className }: { className?: string }) {
    const beads = Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        // Rounded so server and browser print identical values (avoids hydration mismatch)
        return {
            x: Math.round((50 + 34 * Math.cos(a)) * 100) / 100,
            y: Math.round((50 + 34 * Math.sin(a)) * 100) / 100,
        };
    });
    return (
        <svg viewBox="0 0 100 100" className={className} aria-hidden>
            {beads.map((b, i) => (
                <circle key={i} cx={b.x} cy={b.y} r={5.5} className="fill-primary/80" />
            ))}
            <path d="M44 88a6 6 0 0 1 12 0z" className="fill-primary" />
        </svg>
    );
}

export function ProductGallery({ name, images }: { name: string; images: string[] }) {
    const [active, setActive] = useState(0)
    const hasImages = images.length > 0
    const count = hasImages ? images.length : 1

    return (
        <div className="flex flex-col gap-4">
            <div className="relative flex aspect-[4/3.4] items-center justify-center overflow-hidden rounded-3xl bg-accent">
                {hasImages ? (
                    <Image
                        key={images[active]}
                        src={images[active]}
                        alt={`${name}, image ${active + 1} of ${count}`}
                        fill
                        priority={active === 0}
                        sizes="(min-width: 1024px) 55vw, 100vw"
                        className="object-cover"
                    />
                ) : (
                    <>
                        <BeadsArt className="w-1/3 max-w-60" />
                        <span className="sr-only">{name}</span>
                    </>
                )}
            </div>

            {count > 1 && (
                <div className="grid grid-cols-4 gap-3" role="group" aria-label="Product images">
                    {images.map((src, i) => (
                        <button
                            key={src}
                            type="button"
                            onClick={() => setActive(i)}
                            aria-label={`Show image ${i + 1}`}
                            aria-pressed={active === i}
                            className={cn(
                                "relative aspect-[3/2] overflow-hidden rounded-xl border bg-accent transition",
                                active === i ? "border-primary ring-2 ring-primary/30" : "hover:border-primary/50",
                            )}
                        >
                            <Image src={src} alt="" fill sizes="120px" className="object-cover" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    )
}

export { BeadsArt };