"use client";

import * as React from "react";
import {
    motion,
    useMotionTemplate,
    useMotionValue,
    useSpring,
    useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

export interface AnimatedCardProps {
    title: string;
    description?: string;
    children?: React.ReactNode;
    className?: string;
}

export function AnimatedCard({
    title,
    description,
    children,
    className,
}: AnimatedCardProps) {
    const ref = React.useRef<HTMLDivElement>(null);

    // Mouse position inside the card, from 0 to 1 on each axis
    const x = useMotionValue(0.5);
    const y = useMotionValue(0.5);

    // Smooth 3D tilt that follows the cursor
    const spring = { stiffness: 200, damping: 20 };
    const rotateX = useSpring(useTransform(y, [0, 1], [8, -8]), spring);
    const rotateY = useSpring(useTransform(x, [0, 1], [-8, 8]), spring);

    // Soft glow that follows the cursor
    const glowX = useTransform(x, (v) => `${v * 100}%`);
    const glowY = useTransform(y, (v) => `${v * 100}%`);
    const glow = useMotionTemplate`radial-gradient(300px circle at ${glowX} ${glowY}, rgba(99, 102, 241, 0.25), transparent 70%)`;

    function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
        const rect = ref.current?.getBoundingClientRect();
        if (!rect) return;
        x.set((e.clientX - rect.left) / rect.width);
        y.set((e.clientY - rect.top) / rect.height);
    }

    function handleMouseLeave() {
        x.set(0.5);
        y.set(0.5);
    }

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            style={{ rotateX, rotateY, transformPerspective: 800 }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className={cn(
                "relative w-full max-w-sm overflow-hidden rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900",
                className
            )}
        >
            <motion.div
                aria-hidden
                style={{ background: glow }}
                className="pointer-events-none absolute inset-0"
            />
            <div className="relative">
                <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">
                    {title}
                </h3>
                {description && (
                    <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                        {description}
                    </p>
                )}
                {children && <div className="mt-4">{children}</div>}
            </div>
        </motion.div>
    );
}