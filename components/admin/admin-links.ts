import { CalendarDays, GraduationCap, LayoutGrid, ShoppingBag, type LucideIcon } from "lucide-react"
import { isActivePath } from "@/lib/nav"

export type BadgeKey = "orders" | "bookings"
export type AdminBadges = Partial<Record<BadgeKey, number>>

export type AdminChild = { href: string; label: string; badge?: BadgeKey; exact?: boolean }
export type AdminGroup = { key: string; label: string; icon: LucideIcon; children: AdminChild[] }

export const adminDashboard = { href: "/admin", label: "Dashboard", icon: LayoutGrid, exact: true }

export const adminGroups: AdminGroup[] = [
  {
    key: "shop",
    label: "Shop",
    icon: ShoppingBag,
    children: [
      { href: "/admin/orders", label: "Orders", badge: "orders" },
      { href: "/admin/products", label: "Products" },
      { href: "/admin/banners", label: "Banners" },
    ],
  },
  {
    key: "sessions",
    label: "Sessions",
    icon: CalendarDays,
    children: [
      { href: "/admin/bookings", label: "Bookings", badge: "bookings" },
      { href: "/admin/availability", label: "Availability" },
      { href: "/admin/services", label: "Services" },
    ],
  },
  {
    key: "workshops",
    label: "Workshops",
    icon: GraduationCap,
    children: [{ href: "/admin/workshops", label: "Workshops" }],
  },
]

// Clicking a group in the top bar opens its first page.
export const groupHref = (g: AdminGroup) => g.children[0].href

export const isGroupActive = (g: AdminGroup, pathname: string) =>
  g.children.some((c) => isActivePath(pathname, c.href, c.exact))

// A group's number is the sum of its pages' numbers (Shop 3 = Orders 3).
export const childBadge = (c: AdminChild, badges: AdminBadges) => (c.badge ? (badges[c.badge] ?? 0) : 0)
export const groupBadge = (g: AdminGroup, badges: AdminBadges) =>
  g.children.reduce((sum, c) => sum + childBadge(c, badges), 0)