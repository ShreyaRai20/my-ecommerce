import { BriefcaseBusiness, CalendarClock, Image as ImageIcon, LayoutGrid, Package, ShoppingCart } from "lucide-react"

export const adminLinks = [
    { href: "/admin", label: "Dashboard", icon: LayoutGrid, exact: true },
    { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
    { href: "/admin/products", label: "Products", icon: Package },
    { href: "/admin/banners", label: "Banners", icon: ImageIcon },
    { href: "/admin/availability", label: "Availability", icon: CalendarClock },
    { href: "/admin/services", label: "Service", icon: BriefcaseBusiness },
]