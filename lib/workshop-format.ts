// All workshop times are shown in India time (IST).
const TZ = "Asia/Kolkata"
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: TZ, ...o })

const dayNum = fmt({ day: "numeric" })
const monthYear = fmt({ month: "short", year: "numeric" })
const fullDay = fmt({ weekday: "short", day: "numeric", month: "short", year: "numeric" })
const timeOnly = fmt({ hour: "numeric", minute: "2-digit", hour12: true })
const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 })

type D = { startsAt: Date; endsAt: Date }

const joinList = (a: string[]) => (a.length <= 1 ? (a[0] ?? "") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`)

// "14, 15, 16 and 23 Mar 2027"  |  "18 Nov 2026"  |  the note, when dates are not fixed
export function formatDates(dates: D[], note = "") {
  if (!dates.length) return note || "Dates to be announced"
  const groups = new Map<string, string[]>()
  for (const d of dates) {
    const key = monthYear.format(d.startsAt)
    const days = groups.get(key) ?? []
    const n = dayNum.format(d.startsAt)
    if (!days.includes(n)) days.push(n)
    groups.set(key, days)
  }
  return [...groups].map(([my, days]) => `${joinList(days)} ${my}`).join(", ")
}

// "10:00 am to 1:00 pm", or "Times vary" when days differ
export function formatTimes(dates: D[]) {
  if (!dates.length) return ""
  const set = new Set(dates.map((d) => `${timeOnly.format(d.startsAt)} to ${timeOnly.format(d.endsAt)}`))
  return set.size === 1 ? [...set][0] : "Times vary"
}

// "1 day", "4 days"
export function formatDuration(dates: D[]) {
  const n = new Set(dates.map((d) => fullDay.format(d.startsAt))).size
  return n === 0 ? "" : n === 1 ? "1 day" : `${n} days`
}

// "Sun, 14 Mar 2027"
export const formatFullDay = (d: Date) => fullDay.format(d)
export const formatTimeRange = (d: D) => `${timeOnly.format(d.startsAt)} to ${timeOnly.format(d.endsAt)}`

// Prices are stored in paise.
export const formatRupees = (paise: number | null) => (paise == null ? "Contact for fee" : rupees.format(paise / 100))