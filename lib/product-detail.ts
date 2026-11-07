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

export const products: ProductDetail[] = [
    {
        slug: "5-mukhi-rudraksha-mala",
        name: "5 Mukhi Rudraksha Mala",
        category: "Rudraksha",
        categorySlug: "rudraksha",
        price: 1999,
        stock: 2,
        description: "A traditional 108-bead mala. Product description goes here.",
        sizes: ["8 mm", "10 mm", "12 mm"],
        defaultSize: "10 mm",
        imageCount: 4,
        details: [
            { label: "Material", value: "Rudraksha" },
            { label: "Mukhi", value: "5 Mukhi" },
            { label: "Beads", value: "108 + 1" },
            { label: "Shipping", value: "[Details]" },
        ],
    },
    {
        slug: "rose-quartz-bracelet",
        name: "Rose Quartz Bracelet",
        category: "Crystals",
        categorySlug: "crystals",
        price: 799,
        stock: 3,
        description: "Hand-strung rose quartz beads. Product description goes here.",
        sizes: ["6 mm", "8 mm"],
        defaultSize: "6 mm",
        imageCount: 4,
        details: [
            { label: "Material", value: "Rose quartz" },
            { label: "Fit", value: "Stretch" },
            { label: "Beads", value: "Approx. 28" },
            { label: "Shipping", value: "[Details]" },
        ],
    },
    {
        slug: "amethyst-pyramid",
        name: "Amethyst Pyramid",
        category: "Crystals",
        categorySlug: "crystals",
        price: 1450,
        stock: 12,
        description: "A polished amethyst pyramid. Product description goes here.",
        imageCount: 4,
        details: [
            { label: "Material", value: "Amethyst" },
            { label: "Shape", value: "Pyramid" },
            { label: "Height", value: "[Size]" },
            { label: "Shipping", value: "[Details]" },
        ],
    },
    {
        slug: "rider-waite-tarot-deck",
        name: "Rider-Waite Tarot Deck",
        category: "Tarot",
        categorySlug: "tarot",
        price: 1250,
        stock: 20,
        description: "The classic 78-card deck. Product description goes here.",
        imageCount: 4,
        details: [
            { label: "Cards", value: "78" },
            { label: "Edition", value: "Classic" },
            { label: "Includes", value: "Guidebook" },
            { label: "Shipping", value: "[Details]" },
        ],
    },
];

export function getProduct(slug: string) {
    return products.find((p) => p.slug === slug);
}

export function getRelated(slug: string, limit = 3) {
    return products.filter((p) => p.slug !== slug).slice(0, limit);
}

export const formatINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;