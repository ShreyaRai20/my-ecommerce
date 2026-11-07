"use client"

import Link from "next/link"
import Image from "next/image"
import { useMemo, useState, useTransition } from "react"
import { MoreHorizontal, Package, Search, Star } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import type { StoredProduct } from "@/lib/products"
import { cn } from "@/lib/utils"
import { formatPrice } from "@/lib/format"
import { toggleProductStatusAction, deleteProductAction } from "@/app/(admin)/admin/products/row-actions"

const pill = {
    green: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-transparent",
    amber: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-transparent",
    red: "bg-red-500/15 text-red-700 dark:text-red-400 border-transparent",
    primary: "bg-primary/15 text-primary border-transparent",
}

const COLUMN_COUNT = 8

function StockCell({ stock, threshold = 5 }: { stock: number; threshold?: number }) {
    return (
        <div className="flex items-center gap-2">
            <span>{stock}</span>
            {stock === 0 ? (
                <Badge className={pill.red}>Out</Badge>
            ) : stock <= threshold ? (
                <Badge className={pill.amber}>Low</Badge>
            ) : null}
        </div>
    )
}

export function ProductsTable({ initial }: { initial: StoredProduct[] }) {
    const [query, setQuery] = useState("")
    const [pending, startTransition] = useTransition()

    // The list comes straight from the server. After an action runs, the page re-renders with fresh data.
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return initial
        return initial.filter(
            (p) =>
                p.name.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q) ||
                p.slug.toLowerCase().includes(q),
        )
    }, [initial, query])

    const toggleStatus = (id: string) =>
        startTransition(async () => {
            await toggleProductStatusAction(id)
        })

    const remove = (id: string, name: string) => {
        if (window.confirm(`Delete "${name}"? This can't be undone.`)) {
            startTransition(async () => {
                await deleteProductAction(id)
            })
        }
    }

    return (
        <div className="space-y-4">
            <div className="relative max-w-sm">
                <Search
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                />
                <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search products..."
                    aria-label="Search products"
                    className="pl-9"
                />
            </div>

            <div className={cn("overflow-x-auto rounded-xl border bg-card transition-opacity", pending && "opacity-60")}>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Compare-at</TableHead>
                            <TableHead>Stock</TableHead>
                            <TableHead>Variants</TableHead>
                            <TableHead>Featured</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="w-12">
                                <span className="sr-only">Actions</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filtered.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={COLUMN_COUNT}
                                    className="h-32 text-center text-muted-foreground"
                                >
                                    {query ? `No products match “${query}”.` : "No products yet."}
                                </TableCell>
                            </TableRow>
                        ) : (
                            filtered.map((p) => {
                                const status = p.status ?? "published"
                                const variantCount = p.variants?.length ?? 0
                                return (
                                    <TableRow key={p.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-accent text-primary">
                                                    {p.images?.[0] ? (
                                                        <Image src={p.images[0]} alt="" fill sizes="40px" className="object-cover" />
                                                    ) : (
                                                        <Package className="size-5" aria-hidden />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <Link
                                                        href={`/admin/products/${p.id}`}
                                                        className="font-medium hover:text-primary"
                                                    >
                                                        {p.name}
                                                    </Link>
                                                    <p className="text-sm text-muted-foreground">
                                                        {p.category}
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>{formatPrice(p.price)}</TableCell>
                                        <TableCell>
                                            {p.comparePrice != null ? (
                                                <span className="text-muted-foreground line-through">
                                                    {formatPrice(p.comparePrice)}
                                                </span>
                                            ) : (
                                                <span className="text-muted-foreground">—</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <StockCell stock={p.stock} threshold={p.lowStockThreshold} />
                                        </TableCell>
                                        <TableCell>
                                            {variantCount > 0 ? (
                                                <span>
                                                    {variantCount}
                                                    {p.variantLabel ? (
                                                        <span className="text-muted-foreground"> · {p.variantLabel}</span>
                                                    ) : null}
                                                </span>
                                            ) : (
                                                <span className="text-muted-foreground">—</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {p.featured ? (
                                                <Badge className={pill.primary}>
                                                    <Star className="size-3 fill-current" aria-hidden />
                                                    Featured
                                                </Badge>
                                            ) : (
                                                <span className="text-muted-foreground">—</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                className={cn(
                                                    status === "published" ? pill.green : pill.red,
                                                )}
                                            >
                                                {status === "published" ? "Published" : "Draft"}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <DropdownMenu>
                                                <DropdownMenuTrigger
                                                    render={
                                                        <Button
                                                            variant="outline"
                                                            size="icon"
                                                            aria-label={`Actions for ${p.name}`}
                                                        />
                                                    }
                                                >
                                                    <MoreHorizontal />
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem
                                                        render={<Link href={`/admin/products/${p.id}`} />}
                                                    >
                                                        Edit
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem disabled={pending} onClick={() => toggleStatus(p.id)}>
                                                        {status === "published" ? "Unpublish" : "Publish"}
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        disabled={pending}
                                                        className="text-destructive focus:text-destructive"
                                                        onClick={() => remove(p.id, p.name)}
                                                    >
                                                        Delete
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                )
                            })
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}