import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"
import { redirect } from "next/navigation"
import { Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { getIsAdmin } from "@/lib/auth"
import { getServices } from "@/lib/services"
import { cn } from "@/lib/utils"
import { ServiceRowActions } from "@/components/admin/services/service-row-actions"
import {
    durationsLabel,
    priceLabel,
    MODE_LABEL,
} from "@/lib/service-format"

export const metadata: Metadata = { title: "Sessions" }

export default function AdminServicesPage() {
    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h1 className="font-heading text-3xl font-bold sm:text-4xl">Sessions</h1>
                    <p className="text-muted-foreground">Names, lengths and fees customers can book</p>
                </div>
                <Button nativeButton={false} render={<Link href="/admin/services/new" />}>
                    <Plus /> Add session
                </Button>
            </div>

            <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-muted" />}>
                <ServicesTable />
            </Suspense>
        </div>
    )
}

async function ServicesTable() {
    if (!(await getIsAdmin())) redirect("/")

    const services = await getServices()

    return (
        <div className="overflow-x-auto rounded-xl border bg-card">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Session</TableHead>
                        <TableHead>Lengths</TableHead>
                        <TableHead>Fee</TableHead>
                        <TableHead>Where</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="w-48 text-right">
                            <span className="sr-only">Actions</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {services.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                                No sessions yet. Add your first one.
                            </TableCell>
                        </TableRow>
                    ) : (
                        services.map((s) => (
                            <TableRow key={s.id}>
                                <TableCell>
                                    <Link href={`/admin/services/${s.id}`} className="font-medium hover:text-primary">
                                        {s.title}
                                    </Link>
                                    <p className="max-w-xs truncate text-sm text-muted-foreground">
                                        {s.shortDescription}
                                    </p>
                                </TableCell>
                                <TableCell className="whitespace-nowrap">{durationsLabel(s.options)}</TableCell>
                                <TableCell className="whitespace-nowrap">{priceLabel(s.options)}</TableCell>
                                <TableCell className="whitespace-nowrap">{MODE_LABEL[s.mode]}</TableCell>
                                <TableCell>
                                    <Badge
                                        className={cn(
                                            "border-transparent",
                                            s.active
                                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                                                : "bg-muted text-muted-foreground",
                                        )}
                                    >
                                        {s.active ? "Visible" : "Hidden"}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <ServiceRowActions id={s.id} title={s.title} active={s.active} />
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    )
}