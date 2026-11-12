"use client"

import Link from "next/link"
import { useState } from "react"
import {
    CalendarDays,
    MoreHorizontal,
    Plus,
    Pencil,
    Trash2,
    Users,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs"

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import type { WorkshopListItem } from "@/lib/workshops"

// --------------------------------------------------
// Types
// --------------------------------------------------

type WorkshopCategory = WorkshopListItem["category"]

// --------------------------------------------------
// Helpers
// --------------------------------------------------

// Fee arrives in paise
const formatPrice = (paise: number) =>
    paise === 0 ? "Free" : `₹${(paise / 100).toLocaleString("en-IN")}`

// --------------------------------------------------
// Workshop table row
// --------------------------------------------------

function WorkshopRow({ workshop }: { workshop: WorkshopListItem }) {
    const percentage =
        workshop.capacity > 0
            ? Math.min(
                (workshop.booked / workshop.capacity) * 100,
                100
            )
            : 0

    const isFull =
        workshop.capacity > 0 &&
        workshop.booked >= workshop.capacity

    return (
        <tr className="group border-b border-border transition-colors last:border-0 hover:bg-secondary/40">

            {/* Workshop */}
            <td className="px-4 py-4">
                <div className="font-medium text-foreground">
                    {workshop.title}
                </div>

                <div className="mt-1 text-xs text-muted-foreground">
                    {workshop.duration}
                </div>
            </td>

            {/* Dates */}
            <td className="px-4 py-4">
                <div className="text-sm font-medium">
                    {workshop.dates}
                </div>

                <div className="mt-1 text-xs text-muted-foreground">
                    {workshop.time}
                </div>
            </td>

            {/* Format */}
            <td className="px-4 py-4">
                <Badge
                    variant="secondary"
                    className={
                        workshop.format === "Online"
                            ? "border-0 bg-success-soft text-success"
                            : "border-0 bg-secondary text-secondary-foreground"
                    }
                >
                    {workshop.format}
                </Badge>
            </td>

            {/* Seats */}
            <td className="min-w-[145px] px-4 py-4">
                <div className="flex items-center justify-between gap-2 text-sm">
                    <Link
                        href={`/admin/workshops/${workshop.id}/registrations`}
                        className="font-medium tabular-nums hover:underline"
                    >
                        {workshop.booked} of {workshop.capacity}
                    </Link>

                    {isFull && (
                        <Badge className="border-0 bg-warning-soft text-warning">
                            Full
                        </Badge>
                    )}
                </div>

                <div
                    className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
                    role="progressbar"
                    aria-label={`Seats booked for ${workshop.title}`}
                    aria-valuemin={0}
                    aria-valuemax={workshop.capacity}
                    aria-valuenow={Math.min(
                        workshop.booked,
                        workshop.capacity
                    )}
                >
                    <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${percentage}%` }}
                    />
                </div>
            </td>

            {/* Fee */}
            <td className="px-4 py-4 text-sm font-medium tabular-nums">
                {formatPrice(workshop.fee)}
            </td>

            {/* Status */}
            <td className="px-4 py-4">
                <Badge
                    variant="secondary"
                    className={
                        workshop.status === "Published"
                            ? "border-0 bg-success-soft text-success"
                            : "border-0 bg-muted text-muted-foreground"
                    }
                >
                    {workshop.status}
                </Badge>
            </td>

            {/* Actions */}
            <td className="px-3 py-4 text-right">
                <DropdownMenu>
                    <DropdownMenuTrigger
                        render={
                            <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 opacity-70 hover:opacity-100"
                                aria-label={`Actions for ${workshop.title}`}
                            />
                        }
                    >
                        <MoreHorizontal className="h-4 w-4" />
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end">

                        {/* Registrations */}
                        <DropdownMenuItem
                            render={
                                <Link
                                    href={`/admin/workshops/${workshop.id}/registrations`}
                                />
                            }
                        >
                            <Users className="mr-2 h-4 w-4" />
                            View registrations
                        </DropdownMenuItem>

                        {/* Edit */}
                        <DropdownMenuItem
                            render={
                                <Link href={`/admin/workshops/${workshop.id}`} />
                            }
                        >
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit workshop
                        </DropdownMenuItem>

                        <DropdownMenuSeparator />

                        {/* Delete */}
                        <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            disabled
                        >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete workshop
                        </DropdownMenuItem>

                    </DropdownMenuContent>
                </DropdownMenu>
            </td>
        </tr>
    )
}

// --------------------------------------------------
// Main workshops table
// --------------------------------------------------

export function WorkshopsTable({
    workshops,
}: {
    workshops: WorkshopListItem[]
}) {
    const [activeTab, setActiveTab] =
        useState<WorkshopCategory>("upcoming")

    const upcoming = workshops.filter(
        (item) => item.category === "upcoming"
    )

    const past = workshops.filter(
        (item) => item.category === "past"
    )

    const drafts = workshops.filter(
        (item) => item.category === "draft"
    )

    const currentItems =
        activeTab === "upcoming"
            ? upcoming
            : activeTab === "past"
                ? past
                : drafts

    return (
        <div className="space-y-5">

            {/* Header action */}
            <div className="flex justify-end">

                <Button
                    nativeButton={false}
                    render={
                        <Link href="/admin/workshops/new" />
                    }
                    className="gap-2 shadow-sm"
                >
                    <Plus className="h-4 w-4" />
                    Add workshop
                </Button>

            </div>

            {/* Tabs */}
            <Tabs
                value={activeTab}
                onValueChange={(value) =>
                    setActiveTab(value as WorkshopCategory)
                }
                className="w-full"
            >

                <TabsList className="h-auto gap-1 bg-transparent p-0">

                    <TabsTrigger
                        value="upcoming"
                        className="rounded-lg px-4 py-2 data-[state=active]:bg-secondary data-[state=active]:text-primary"
                    >
                        Upcoming ({upcoming.length})
                    </TabsTrigger>

                    <TabsTrigger
                        value="past"
                        className="rounded-lg px-4 py-2 data-[state=active]:bg-secondary data-[state=active]:text-primary"
                    >
                        Past ({past.length})
                    </TabsTrigger>

                    <TabsTrigger
                        value="draft"
                        className="rounded-lg px-4 py-2 data-[state=active]:bg-secondary data-[state=active]:text-primary"
                    >
                        Drafts ({drafts.length})
                    </TabsTrigger>

                </TabsList>

                {/* Workshop content */}
                <TabsContent value={activeTab} className="mt-3">

                    <div className="overflow-hidden rounded-xl border border-border bg-card">

                        <div className="overflow-x-auto">

                            <table className="w-full min-w-[950px] text-left">

                                {/* Table header */}
                                <thead className="border-b border-border bg-muted/40">
                                    <tr className="text-xs font-medium text-muted-foreground">

                                        <th className="px-4 py-3">
                                            Workshop
                                        </th>

                                        <th className="px-4 py-3">
                                            Dates
                                        </th>

                                        <th className="px-4 py-3">
                                            Format
                                        </th>

                                        <th className="px-4 py-3">
                                            Seats
                                        </th>

                                        <th className="px-4 py-3">
                                            Fee
                                        </th>

                                        <th className="px-4 py-3">
                                            Status
                                        </th>

                                        <th className="px-4 py-3" />

                                    </tr>
                                </thead>

                                {/* Table body */}
                                <tbody>

                                    {currentItems.length > 0 ? (

                                        currentItems.map((workshop) => (
                                            <WorkshopRow
                                                key={workshop.id}
                                                workshop={workshop}
                                            />
                                        ))

                                    ) : (

                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-4 py-16 text-center"
                                            >
                                                <CalendarDays className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />

                                                <p className="font-medium">
                                                    No workshops found
                                                </p>

                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    Workshops in this category will appear here.
                                                </p>
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </div>

                </TabsContent>

            </Tabs>

        </div>
    )
}