import type { Product } from "@/lib/data"

export const sortOptions = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
] as const

export type SortValue = (typeof sortOptions)[number]["value"]

export function parseSort(v?: string): SortValue {
  return sortOptions.some((o) => o.value === v) ? (v as SortValue) : "featured"
}

export function applyFilters(
  items: Product[],
  { category, q, sort }: { category?: string; q?: string; sort: SortValue }
) {
  let list = items

  if (category) list = list.filter((p) => p.categorySlug === category)

  const term = q?.trim().toLowerCase()
  if (term) {
    list = list.filter(
      (p) => p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term)
    )
  }

  // [...list] makes a copy so the original array is never changed.
  const sorted = [...list]
  if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price)
  else if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price)
  else if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name))
  else sorted.sort((a, b) => Number(!!b.featured) - Number(!!a.featured)) // featured first

  return sorted
}