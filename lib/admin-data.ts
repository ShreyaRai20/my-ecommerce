// Mock data for the admin dashboard (frontend-only phase).
// Replace with real queries when the backend exists.

export type OrderStatus = "Pending" | "Paid" | "Shipped"

export type AdminOrder = {
    id: string
    customer: string
    email: string
    status: OrderStatus
    total: number
}

export const dashboardStats = {
    revenue: 124500,
    revenueChangePct: 12.4, // vs last week
    orders: 86,
    toShip: 9,
    products: 37,
    lowStock: 4,
    customers: 120,
    newCustomersThisWeek: 8,
}

export const revenueSeries = [
    { label: "24 Oct", value: 4200 },
    { label: "25 Oct", value: 5600 },
    { label: "26 Oct", value: 4800 },
    { label: "27 Oct", value: 7000 },
    { label: "28 Oct", value: 6400 },
    { label: "29 Oct", value: 8200 },
    { label: "30 Oct", value: 7600 },
    { label: "31 Oct", value: 9400 },
    { label: "1 Nov", value: 8800 },
    { label: "2 Nov", value: 10400 },
    { label: "3 Nov", value: 9200 },
    { label: "4 Nov", value: 11800 },
]

export const bestSellers = [
    { name: "5 Mukhi Rudraksh Mala", sold: 48 },
    { name: "Rider-Waite Tarot Deck", sold: 35 },
    { name: "Rose Quartz Bracelet", sold: 27 },
    { name: "Gomti Chakra Set", sold: 19 },
]

export const recentOrders: AdminOrder[] = [
    { id: "#57DA", customer: "Customer One", email: "one@example.com", status: "Shipped", total: 1999 },
    { id: "#QHF6", customer: "Customer Two", email: "two@example.com", status: "Paid", total: 1250 },
    { id: "#KO8B", customer: "Customer Three", email: "three@example.com", status: "Pending", total: 799 },
]