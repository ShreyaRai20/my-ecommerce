"use client";

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { Button } from "../ui/button";

export function AdminLink() {
    const { isLoaded, sessionClaims } = useAuth();
    if (!isLoaded || sessionClaims?.metadata?.role !== "admin") return null;

    return (
        <Button variant="ghost" className="hidden md:inline-flex" nativeButton={false} render={<Link href="/admin" />}>
            Admin
        </Button>
    );
}