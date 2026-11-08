"use client"

import { UserButton } from "@clerk/nextjs"
import { CalendarDays, Package } from "lucide-react"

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
            </UserButton.MenuItems>
        </UserButton>
    )
}