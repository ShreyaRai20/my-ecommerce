// components/common/nav-switcher.tsx
"use client";
import { usePathname } from "next/navigation";
import { AdminNav } from "../admin/admin-nav";
import { MainNav } from "./main-nav";
import Link from "next/link";

export function NavSwitcher({ links, getIsAdmin }: { links: { href: string; label: string }[]; getIsAdmin: boolean }) {
    const pathname = usePathname();
    const inAdmin = getIsAdmin && pathname.startsWith("/admin");

    if (inAdmin) return <AdminNav />;
    return <MainNav links={getIsAdmin ? [...links, { href: "/admin", label: "Admin" }] : links} />;
}