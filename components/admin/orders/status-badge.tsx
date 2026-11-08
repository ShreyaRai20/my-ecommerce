import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { OrderStatus } from "@/lib/generated/prisma/client"

const styles: Record<OrderStatus, string> = {
    PENDING: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
    CONFIRMED: "bg-sky-500/15 text-sky-700 dark:text-sky-400",
    SHIPPED: "bg-primary/15 text-primary",
    DELIVERED: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    CANCELLED: "bg-red-500/15 text-red-700 dark:text-red-400",
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
    PENDING: "Pending",
    CONFIRMED: "Confirmed",
    SHIPPED: "Shipped",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
}

export function StatusBadge({ status }: { status: OrderStatus }) {
    return <Badge className={cn("border-transparent", styles[status])}>{STATUS_LABEL[status]}</Badge>
}