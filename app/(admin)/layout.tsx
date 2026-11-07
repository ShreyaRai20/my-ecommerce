// Save as: app/(admin)/layout.tsx
import Link from "next/link"
import { Suspense } from "react"
import { Moon } from "lucide-react"
import { AdminNav } from "@/components/admin/admin-nav"
import { ThemeToggle } from "@/components/common/theme-toggle"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    )
}