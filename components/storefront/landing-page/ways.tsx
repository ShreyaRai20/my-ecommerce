import Link from "next/link"
import { ArrowRight, CalendarDays, GraduationCap, ShoppingBag } from "lucide-react"
import { Card } from "@/components/ui/card"
import { HoverLift, StaggerList, StaggerListItem } from "../../common/motion"

const ways = [
    { href: "/sessions", icon: CalendarDays, title: "Sessions", text: "One-to-one readings and healing, in person or online." },
    { href: "/workshops", icon: GraduationCap, title: "Workshops", text: "Multi-day courses and group events with limited seats." },
    { href: "/shop", icon: ShoppingBag, title: "Shop", text: "Rudraksh, crystals, oracle cards and vastu items." },
]

export default function Ways() {
    return (
        <section aria-label="What we offer" className="mx-auto max-w-7xl px-4 sm:px-6">
            <StaggerList className="grid gap-4 md:grid-cols-3">
                {ways.map(({ href, icon: Icon, title, text }) => (
                    <StaggerListItem key={href}>
                        <HoverLift>
                            <Link
                                href={href}
                                className="group block rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
                            >
                                <Card className="h-full gap-3 p-6 transition-colors group-hover:bg-accent">
                                    <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
                                        <Icon className="size-5" aria-hidden />
                                    </span>
                                    <h2 className="font-heading text-2xl font-bold">{title}</h2>
                                    <p className="text-sm leading-relaxed text-muted-foreground">{text}</p>
                                    <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-semibold text-primary">
                                        Explore
                                        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
                                    </span>
                                </Card>
                            </Link>
                        </HoverLift>
                    </StaggerListItem>
                ))}
            </StaggerList>
        </section>
    )
}