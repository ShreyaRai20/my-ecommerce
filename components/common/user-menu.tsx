"use client"

import { UserButton } from "@clerk/nextjs"
import { CalendarDays, GraduationCap, Package } from "lucide-react"

export function UserMenu() {
    return (
        <UserButton>
            <UserButton.MenuItems>
                <UserButton.Link
                    label="My orders"
                    labelIcon={<Package className="size-4" />}
                    href="/orders"
                />
                <UserButton.Link
                    label="My bookings"
                    labelIcon={<CalendarDays className="size-4" />}
                    href="/bookings"
                />
                <UserButton.Link
                    label="My workshops"
                    labelIcon={<GraduationCap className="size-4" />}
                    href="/my-workshops"
                />
            </UserButton.MenuItems>
        </UserButton>
    )
}