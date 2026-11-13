"use client"

import { useRef, type ReactNode } from "react"
import {
    motion,
    useMotionValue,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from "motion/react"
import { cn } from "@/lib/utils"
import { Starfield } from "./starfield"

// \uFE0E asks the browser for the plain symbol instead of a coloured emoji
const SIGNS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"].map((g) => `${g}\uFE0E`)
const ZODIAC = SIGNS.map((g, i) => {
    const a = (i / 12) * 2 * Math.PI
    return { g, x: (50 + 46 * Math.cos(a)).toFixed(2), y: (50 + 46 * Math.sin(a)).toFixed(2) }
})

// size = ring width as % of the scene, dur = seconds per full turn, start = starting angle
const RINGS = [
    { size: 22, dur: 30, start: 20, planet: { size: 8, cls: "bg-chart-2" } },
    { size: 34, dur: 46, start: 200, planet: { size: 14, cls: "bg-chart-3" } },
    { size: 48, dur: 70, start: 80, dashed: true, planet: { size: 10, cls: "bg-chart-4" } },
    { size: 64, dur: 100, start: 300, planet: { size: 18, cls: "bg-primary", saturn: true } },
    { size: 82, dur: 140, start: 150, reverse: true, planet: { size: 12, cls: "bg-chart-5" } },
    { size: 100, dur: 200, start: 40, planet: { size: 9, cls: "bg-foreground" } },
]

const SHOOTERS = [
    { top: "12%", left: "6%", delay: 3 },
    { top: "30%", left: "58%", delay: 8 },
    { top: "7%", left: "38%", delay: 14 },
]

const MOON_SHADOW =
    "inset -14px -10px 26px rgba(0,0,0,.28), 0 0 70px color-mix(in oklab, var(--primary) 35%, transparent)"

export function CosmicHero({ children }: { children: ReactNode }) {
    const ref = useRef<HTMLElement>(null)
    const reduce = useReducedMotion()

    // Scroll: the scene and the stars drift at different speeds
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] })
    const scrollY = useTransform(scrollYProgress, [0, 1], [0, 140])
    const starsY = useTransform(scrollYProgress, [0, 1], [0, 50])

    // Pointer: the scene follows the mouse a little
    const mx = useMotionValue(0)
    const my = useMotionValue(0)
    const x = useSpring(mx, { stiffness: 60, damping: 20 })
    const y = useSpring(my, { stiffness: 60, damping: 20 })
    const sceneY = useTransform([scrollY, y], (v: number[]) => v[0] + v[1])

    function onMove(e: React.MouseEvent<HTMLElement>) {
        if (reduce) return
        const r = e.currentTarget.getBoundingClientRect()
        mx.set(((e.clientX - r.left) / r.width - 0.5) * 24)
        my.set(((e.clientY - r.top) / r.height - 0.5) * 16)
    }

    return (
        // "dark" makes this section a night sky in light mode too
        <section
            ref={ref}
            onMouseMove={onMove}
            className="dark relative isolate overflow-hidden rounded-b-[2.5rem] bg-background text-foreground"
        >
            {/* stars */}
            <motion.div aria-hidden style={reduce ? undefined : { y: starsY }} className="absolute inset-x-0 -top-10 bottom-0">
                <Starfield count={70} />
            </motion.div>

            {/* shooting stars */}
            {!reduce &&
                SHOOTERS.map((s, i) => (
                    <motion.span
                        key={i}
                        aria-hidden
                        className="absolute h-px w-28 rotate-[22deg] bg-linear-to-r from-transparent to-foreground"
                        style={{ top: s.top, left: s.left }}
                        initial={{ opacity: 0, x: 0 }}
                        animate={{ opacity: [0, 1, 0], x: [0, 380] }}
                        transition={{ duration: 1.4, ease: "easeOut", repeat: Infinity, repeatDelay: 9, delay: s.delay }}
                    />
                ))}

            {/* the scene: moon in the middle, planets on rings, zodiac wheel */}
            <motion.div
                aria-hidden
                style={reduce ? undefined : { x, y: sceneY }}
                className="pointer-events-none absolute left-1/2 top-[190px] -ml-[550px] -mt-[550px] aspect-square w-[1100px] max-w-none"
            >
                <div className="grid size-full place-items-center [mask-image:radial-gradient(circle,black_30%,transparent_68%)]">
                    {/* soft glow */}
                    <div
                        style={{
                            gridArea: "1/1",
                            width: "26%",
                            height: "26%",
                            background: "radial-gradient(circle, color-mix(in oklab, var(--primary) 32%, transparent), transparent 68%)",
                        }}
                    />

                    {/* orbit rings, each carrying one planet */}
                    {RINGS.map((r, i) => (
                        <motion.div
                            key={i}
                            className={cn("relative rounded-full border border-foreground/15", r.dashed && "border-dashed")}
                            style={{ gridArea: "1/1", width: `${r.size}%`, height: `${r.size}%` }}
                            initial={{ rotate: r.start }}
                            animate={reduce ? undefined : { rotate: r.start + (r.reverse ? -360 : 360) }}
                            transition={{ duration: r.dur, repeat: Infinity, ease: "linear" }}
                        >
                            <span className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
                                <span
                                    className={cn("relative block rounded-full", r.planet.cls)}
                                    style={{ width: r.planet.size, height: r.planet.size }}
                                >
                                    {r.planet.saturn && (
                                        <span
                                            className="absolute left-1/2 top-1/2 h-[7px] -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-full border border-chart-3/80"
                                            style={{ width: r.planet.size * 2 }}
                                        />
                                    )}
                                </span>
                            </span>
                        </motion.div>
                    ))}

                    {/* zodiac wheel, turning the other way */}
                    <motion.div
                        className="relative"
                        style={{ gridArea: "1/1", width: "58%", height: "58%" }}
                        animate={reduce ? undefined : { rotate: -360 }}
                        transition={{ duration: 240, repeat: Infinity, ease: "linear" }}
                    >
                        {ZODIAC.map((z) => (
                            <span
                                key={z.g}
                                className="absolute -translate-x-1/2 -translate-y-1/2 text-xl text-foreground/35"
                                style={{ left: `${z.x}%`, top: `${z.y}%` }}
                            >
                                {z.g}
                            </span>
                        ))}
                    </motion.div>

                    {/* the moon */}
                    <motion.div
                        className="relative size-24 rounded-full bg-foreground md:size-28"
                        style={{ gridArea: "1/1", boxShadow: MOON_SHADOW }}
                        animate={reduce ? undefined : { y: [0, -10, 0] }}
                        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                    >
                        <span className="absolute left-[24%] top-[26%] size-[16%] rounded-full bg-background/20" />
                        <span className="absolute left-[56%] top-[48%] size-[22%] rounded-full bg-background/15" />
                        <span className="absolute left-[34%] top-[64%] size-[11%] rounded-full bg-background/20" />
                    </motion.div>
                </div>
            </motion.div>

            {/* the page text sits on top, below the moon */}
            <div className="relative z-10 mx-auto max-w-4xl px-4 pb-20 pt-[270px] text-center sm:px-6 md:pb-28 md:pt-[310px]">
                {children}
            </div>
        </section>
    )
}