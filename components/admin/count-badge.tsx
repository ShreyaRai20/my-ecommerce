export function CountBadge({ count }: { count?: number }) {
    if (!count) return null
    return (
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-semibold leading-none text-primary-foreground">
            {count > 99 ? "99+" : count}
        </span>
    )
}