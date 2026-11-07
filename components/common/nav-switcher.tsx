// components/common/nav-switcher.tsx
"use client";
import { usePathname } from "next/navigation";
import { AdminNav } from "../admin/admin-nav";
import { MainNav } from "./main-nav";
import Link from "next/link";

export function NavSwitcher({ links, isAdmin }: { links: { href: string; label: string }[]; isAdmin: boolean }) {
    const pathname = usePathname();
    const inAdmin = isAdmin && pathname.startsWith("/admin");

    if (inAdmin) return <AdminNav />;
    return <MainNav links={isAdmin ? [...links, { href: "/admin", label: "Admin" }] : links} />;
}