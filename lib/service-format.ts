
export const MODE_LABEL = {
    IN_PERSON: "In person",
    ONLINE: "Online",
    BOTH: "In person & Online",
}

export function formatDuration(minutes: number | null | undefined) {
    if (!minutes) return ""

    if (minutes < 60) {
        return `${minutes} min`
    }

    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60

    return remainingMinutes === 0
        ? `${hours} hr`
        : `${hours} hr ${remainingMinutes} min`
}

export function durationsLabel(
    options: { durationMinutes: number }[]
) {
    return options
        .map((option) => formatDuration(option.durationMinutes))
        .join(", ")
}

export function priceLabel(
    options: { price: number | null }[]
) {
    if (options.length === 0) return "—"

    if (options.some((option) => option.price == null)) {
        return "Contact for fee"
    }

    const prices = options.map((option) => option.price!)

    if (prices.every((price) => price === prices[0])) {
        return `₹${(prices[0] / 100).toLocaleString("en-IN")}`
    }

    const min = Math.min(...prices) / 100
    const max = Math.max(...prices) / 100

    return `₹${min.toLocaleString("en-IN")} – ₹${max.toLocaleString("en-IN")}`
}
