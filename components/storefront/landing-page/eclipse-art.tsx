"use client"

import { motion } from "motion/react"

const BEADS = Array.from({ length: 14 }, (_, i) => {
    const a = (2 * Math.PI * i) / 14
    return { x: (200 + 150 * Math.cos(a)).toFixed(2), y: (200 + 150 * Math.sin(a)).toFixed(2) }
})

export function EclipseArt() {
    return (
        <motion.svg
            viewBox="0 0 400 400"
            aria-hidden
            className="h-auto w-full max-w-md"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
        >
            <circle cx="200" cy="200" r="192" strokeWidth="2" className="fill-none stroke-border" />

            {/* ring of beads, turning very slowly */}
            <motion.g
                animate={{ rotate: 360 }}
                transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
                style={{ transformOrigin: "50% 50%", transformBox: "fill-box" }}
            >
                {BEADS.map((b, i) => (
                    <circle key={i} cx={b.x} cy={b.y} r="6" fillOpacity=".55" className="fill-primary" />
                ))}
            </motion.g>

            {/* eclipse, floating gently */}
            <motion.g animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
                <circle cx="200" cy="200" r="104" className="fill-secondary" />
                <circle cx="200" cy="200" r="78" className="fill-primary" />
                <circle cx="226" cy="186" r="70" className="fill-secondary" />
            </motion.g>
        </motion.svg>
    )
}