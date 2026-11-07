"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { MoreHorizontal, Package, Search } from "lucide-react"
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
import type { Product } from "@/lib/data"
import { cn } from "@/lib/utils"
import { formatPrice } from "@/lib/format"

const formatINR = (n: number) => `₹${n.toLocaleString("en-IN")}`

const pill = {
    green: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-transparent",
    amber: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-transparent",
    red: "bg-red-500/15 text-red-700 dark:text-red-400 border-transparent",
}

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

export function ProductsTable({ initial }: { initial: Product[] }) {
    const [items, setItems] = useState(initial)
    const [query, setQuery] = useState("")

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return items
        return items.filter(
            (p) =>
                p.name.toLowerCase().includes(q) ||
                p.category.toLowerCase().includes(q),
        )
    }, [items, query])

    const toggleStatus = (id: string) =>
        setItems((prev) =>
            prev.map((p) =>
                p.id === id
                    ? {
                        ...p,
                        status:
                            (p.status ?? "published") === "published" ? "draft" : "published",
                    }
                    : p,
            ),
        )

    const remove = (id: string, name: string) => {
        if (window.confirm(`Delete "${name}"? This can't be undone.`)) {
            setItems((prev) => prev.filter((p) => p.id !== id))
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

            <div className="overflow-x-auto rounded-xl border bg-card">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Stock</TableHead>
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
                                    colSpan={5}
                                    className="h-32 text-center text-muted-foreground"
                                >
                                    No products match “{query}”.
                                </TableCell>
                            </TableRow>
                        ) : (
                            filtered.map((p) => {
                                const status = p.status ?? "published"
                                return (
                                    <TableRow key={p.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                                                    <Package className="size-5" aria-hidden />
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
                                            <StockCell stock={p.stock} threshold={p.lowStockThreshold} />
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
                                                    <DropdownMenuItem onClick={() => toggleStatus(p.id)}>
                                                        {status === "published" ? "Unpublish" : "Publish"}
                                                    </DropdownMenuItem>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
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