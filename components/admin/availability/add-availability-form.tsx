"use client"

import { useState, useTransition } from "react"
import { CalendarPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { ServiceMode } from "@/lib/generated/prisma/client" // NEW
import { addAvailabilityAction } from "@/app/(admin)/admin/availability/actions"

const selectClass =
    "h-11 w-full rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring"

const REPEATS = [
    { value: 1, label: "Does not repeat" },
    { value: 2, label: "Weekly for 2 weeks" },
    { value: 4, label: "Weekly for 4 weeks" },
    { value: 8, label: "Weekly for 8 weeks" },
    { value: 12, label: "Weekly for 12 weeks" },
]

// NEW
const MODES: { value: ServiceMode; label: string }[] = [
    { value: "BOTH", label: "Online and in person" },
    { value: "ONLINE", label: "Online only" },
    { value: "IN_PERSON", label: "In person only" },
]

export function AddAvailabilityForm() {
    const [date, setDate] = useState("")
    const [start, setStart] = useState("10:00")
    const [end, setEnd] = useState("13:00")
    const [repeatWeeks, setRepeatWeeks] = useState(1)
    const [mode, setMode] = useState<ServiceMode>("BOTH") // NEW
    const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
    const [pending, startTransition] = useTransition()

    const submit = (e: React.FormEvent) => {
        e.preventDefault()
        setMessage(null)
        startTransition(async () => {
            const res = await addAvailabilityAction({ date, start, end, repeatWeeks, mode }) // CHANGED: mode added
            if (!res.ok) {
                setMessage({ ok: false, text: res.error })
                return
            }
            const base = res.created === 1 ? "Added 1 block." : `Added ${res.created} blocks.`
            const extra =
                res.skipped > 0
                    ? ` ${res.skipped} skipped because ${res.skipped === 1 ? "it overlaps" : "they overlap"} existing blocks.`
                    : ""
            setMessage({ ok: true, text: base + extra })
        })
    }

    return (
        <Card className="gap-4 p-6">
            <div>
                <h2 className="font-heading text-xl font-bold">Add availability</h2>
                <p className="text-sm text-muted-foreground">
                    Customers can book any session inside these times. All times are India Standard Time.
                </p>
            </div>

            {/* CHANGED: lg:grid-cols-6 because there is one more field */}
            <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:items-end">
                <div className="space-y-1.5">
                    <Label htmlFor="av-date">Date</Label>
                    <Input id="av-date" type="date" className="h-11" value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="av-start">From</Label>
                    <Input id="av-start" type="time" className="h-11" value={start} onChange={(e) => setStart(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="av-end">To</Label>
                    <Input id="av-end" type="time" className="h-11" value={end} onChange={(e) => setEnd(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="av-repeat">Repeat</Label>
                    <select
                        id="av-repeat"
                        className={selectClass}
                        value={repeatWeeks}
                        onChange={(e) => setRepeatWeeks(Number(e.target.value))}
                    >
                        {REPEATS.map((r) => (
                            <option key={r.value} value={r.value}>{r.label}</option>
                        ))}
                    </select>
                </div>
                {/* NEW: the online / in person choice */}
                <div className="space-y-1.5">
                    <Label htmlFor="av-mode">Available</Label>
                    <select
                        id="av-mode"
                        className={selectClass}
                        value={mode}
                        onChange={(e) => setMode(e.target.value as ServiceMode)}
                    >
                        {MODES.map((m) => (
                            <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                    </select>
                </div>
                <Button type="submit" size="lg" className="h-11" disabled={pending}>
                    <CalendarPlus /> {pending ? "Adding…" : "Add"}
                </Button>
            </form>

            {message && (
                <p
                    role={message.ok ? "status" : "alert"}
                    className={message.ok ? "text-sm text-emerald-600" : "text-sm text-destructive"}
                >
                    {message.text}
                </p>
            )}
        </Card>
    )
}