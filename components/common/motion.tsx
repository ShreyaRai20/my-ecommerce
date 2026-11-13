"use client"

import type { ReactNode } from "react"
import { motion, MotionConfig, type Variants } from "motion/react"

// Wrap the page once. With reducedMotion="user", visitors who asked their
// device for less motion get no movement animations.
export function MotionProvider({ children }: { children: ReactNode }) {
    return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1] // smooth slow-out
const viewport = { once: true, margin: "-80px" } // animate once, a little before it is fully on screen

// Fade and rise into view as you scroll.
export function Reveal({
    children,
    className,
    delay = 0,
    y = 24,
}: {
    children: ReactNode
    className?: string
    delay?: number
    y?: number
}) {
    return (
        <motion.div
            className={className}
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewport}
            transition={{ duration: 0.6, delay, ease }}
        >
            {children}
        </motion.div>
    )
}

// A group whose children appear one after another.
const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } }
const item: Variants = {
    hidden: { opacity: 0, y: 24 },
    show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
}

type GroupProps = { children: ReactNode; className?: string }

// onMount = play right away (use for things at the top of the page)
export function Stagger({ children, className, onMount = false }: GroupProps & { onMount?: boolean }) {
    return (
        <motion.div
            className={className}
            variants={container}
            initial="hidden"
            {...(onMount ? { animate: "show" } : { whileInView: "show", viewport })}
        >
            {children}
        </motion.div>
    )
}

export function StaggerItem({ children, className }: GroupProps) {
    return (
        <motion.div className={className} variants={item}>
            {children}
        </motion.div>
    )
}

// Same thing for <ul> / <li>, so lists stay proper lists for screen readers.
export function StaggerList({ children, className }: GroupProps) {
    return (
        <motion.ul className={className} variants={container} initial="hidden" whileInView="show" viewport={viewport}>
            {children}
        </motion.ul>
    )
}

export function StaggerListItem({ children, className }: GroupProps) {
    return (
        <motion.li className={className} variants={item}>
            {children}
        </motion.li>
    )
}

// A small lift on hover.
export function HoverLift({ children, className }: GroupProps) {
    return (
        <motion.div
            className={className}
            whileHover={{ y: -4 }}
            transition={{ type: "spring", stiffness: 300, damping: 22 }}
        >
            {children}
        </motion.div>
    )
}