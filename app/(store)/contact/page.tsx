import Link from "next/link"
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react"

import { siteConfig } from "@/lib/site"
import { PageContainer, PageHeader } from "@/components/storefront/page-shell"
import { ContactForm } from "@/components/storefront/contact-form"

export const metadata = {
    title: "Contact",
    description: "Get in touch with us.",
}

const { contact } = siteConfig

const details = [
    { icon: Mail, label: "Email", value: contact.email, href: `mailto:${contact.email}` },
    { icon: Phone, label: "Phone", value: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}` },
    {
        icon: MessageCircle,
        label: "WhatsApp",
        value: "Message us on WhatsApp",
        href: `https://wa.me/${contact.whatsapp}`,
    },
    { icon: MapPin, label: "Studio", value: contact.address },
    { icon: Clock, label: "Hours", value: contact.hours },
]

const help = [
    { label: "Shipping and delivery", href: "/shipping" },
    { label: "Returns and refunds", href: "/returns" },
    { label: "Your bookings", href: "/bookings" },
    { label: "Your workshops", href: "/my-workshops" },
]

export default function ContactPage() {
    return (
        <PageContainer className="py-12 md:py-16">
            <PageHeader
                eyebrow="Contact"
                title="We would love to hear from you"
                description="Questions about a session, a workshop or an order? Send us a message and we will get back to you within one or two working days."
            />

            <div className="mt-12 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
                <div className="space-y-6">
                    <ul className="space-y-3">
                        {details.map(({ icon: Icon, label, value, href }) => (
                            <li
                                key={label}
                                className="flex items-start gap-4 rounded-xl border border-border bg-card p-4"
                            >
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                                    <Icon className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs text-muted-foreground">{label}</p>
                                    {href ? (
                                        <a
                                            href={href}
                                            className="break-words text-sm font-medium hover:text-primary hover:underline"
                                            {...(href.startsWith("http")
                                                ? { target: "_blank", rel: "noreferrer" }
                                                : {})}
                                        >
                                            {value}
                                        </a>
                                    ) : (
                                        <p className="text-sm font-medium">{value}</p>
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>

                    <div className="rounded-xl border border-border bg-secondary/40 p-5">
                        <p className="font-heading text-base font-semibold">Looking for something else?</p>
                        <ul className="mt-2 space-y-1.5 text-sm">
                            {help.map((h) => (
                                <li key={h.href}>
                                    <Link href={h.href} className="text-primary hover:underline">
                                        {h.label} →
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <ContactForm />
            </div>
        </PageContainer>
    )
}