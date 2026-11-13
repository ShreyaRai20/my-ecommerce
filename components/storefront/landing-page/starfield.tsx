"use client"

import { useMemo } from "react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@/lib/utils"

// A tiny seeded random generator, so the server and the browser draw the SAME stars
// (Math.random would give different stars each time and cause a hydration error).
function mulberry32(seed: number) {
    return () => {
        seed |= 0
        seed = (seed + 0x6d2b79f5) | 0
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
}

function makeStars(count: number, seed: number) {
    const r = mulberry32(seed)
    return Array.from({ length: count }, () => ({
        x: `${(r() * 100).toFixed(2)}%`,
        y: `${(r() * 100).toFixed(2)}%`,
        size: Math.round((1 + r() * 2) * 10) / 10,
        delay: Math.round(r() * 50) / 10,
        duration: Math.round((2.5 + r() * 4) * 10) / 10,
    }))
}

// Twinkling stars. Use inside a `relative` box; it fills it.
export function Starfield({ count = 60, seed = 7, className }: { count?: number; seed?: number; className?: string }) {
    const reduce = useReducedMotion()
    const stars = useMemo(() => makeStars(count, seed), [count, seed])

    return (
        <div aria-hidden className={cn("pointer-events-none absolute inset-0", className)}>
            {stars.map((s, i) => (
                <motion.span
                    key={i}
                    className="absolute rounded-full bg-foreground"
                    style={{ left: s.x, top: s.y, width: s.size, height: s.size, ...(reduce ? { opacity: 0.5 } : {}) }}
                    initial={reduce ? false : { opacity: 0.15 }}
                    animate={reduce ? undefined : { opacity: [0.15, 0.9, 0.15] }}
                    transition={{ duration: s.duration, delay: s.delay, repeat: Infinity, ease: "easeInOut" }}
                />
            ))}
        </div>
    )
}