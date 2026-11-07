"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
    productId: string;
    sizes?: string[];
    defaultSize?: string;
    stock: number;
};

export function ProductPurchase({ productId, sizes, defaultSize, stock }: Props) {
    const [size, setSize] = useState(defaultSize ?? sizes?.[0]);
    const [qty, setQty] = useState(1);
    const soldOut = stock <= 0;

    // TODO(backend): wire to cart state / server action.
    function addToCart() {
        console.log("add to cart", { productId, size, qty });
    }
    function buyNow() {
        console.log("buy now", { productId, size, qty });
    }

    return (
        <div className="flex flex-col gap-6">
            {sizes && sizes.length > 0 && (
                <div className="flex flex-col gap-3">
                    <span id="size-label" className="text-sm font-medium text-muted-foreground">
                        Bead size
                    </span>
                    <div role="radiogroup" aria-labelledby="size-label" className="flex flex-wrap gap-3">
                        {sizes.map((s) => (
                            <button
                                key={s}
                                type="button"
                                role="radio"
                                aria-checked={size === s}
                                onClick={() => setSize(s)}
                                className={cn(
                                    "rounded-lg border px-5 py-3 text-sm font-medium transition-colors",
                                    size === s
                                        ? "border-primary/40 bg-accent text-primary"
                                        : "bg-card text-muted-foreground hover:border-primary/40",
                                )}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className="flex flex-wrap items-stretch gap-3">
                <div className="flex h-12 items-center rounded-lg border bg-card">
                    <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={qty <= 1}
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="grid h-full w-11 place-items-center text-muted-foreground disabled:opacity-40"
                    >
                        <Minus className="size-4" />
                    </button>
                    <span aria-live="polite" className="w-8 text-center text-sm font-semibold">
                        {qty}
                    </span>
                    <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={qty >= stock}
                        onClick={() => setQty((q) => Math.min(stock, q + 1))}
                        className="grid h-full w-11 place-items-center text-muted-foreground disabled:opacity-40"
                    >
                        <Plus className="size-4" />
                    </button>
                </div>

                <Button size="lg" className="h-12 min-w-40 flex-1" disabled={soldOut} onClick={addToCart}>
                    {soldOut ? "Sold out" : "Add to cart"}
                </Button>
                <Button
                    size="lg"
                    variant="outline"
                    className="h-12 flex-1 sm:flex-none sm:px-10"
                    disabled={soldOut}
                    onClick={buyNow}
                >
                    Buy now
                </Button>
            </div>
        </div>
    );
}