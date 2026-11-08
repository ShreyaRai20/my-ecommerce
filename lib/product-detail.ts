// Mock data for the product page (frontend-only phase).
// Merge with your existing lib/shop.ts / lib/data.ts, or swap getProduct/getRelated
// for real queries (Sanity) later - the page only depends on these two functions.

export type ProductDetail = {
    slug: string;
    name: string;
    category: string;
    categorySlug: string;
    price: number;
    stock: number;
    description: string;
    sizes?: string[];
    defaultSize?: string;
    imageCount: number;
    details: { label: string; value: string }[];
};