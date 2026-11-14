import Link from "next/link"
import { siteConfig } from "@/lib/site"
import { LegalPage } from "@/components/storefront/page-shell"

export const metadata = { title: "Terms of service" }

const { name, contact } = siteConfig

export default function TermsPage() {
    return (
        <LegalPage
            eyebrow="Legal"
            title="Terms of service"
            intro={`Please read these terms before using ${name}. By using the site, booking a session or buying a product, you agree to them.`}
            sections={[
                {
                    id: "using",
                    title: "Using this site",
                    body: (
                        <p>
                            You must be at least 18 years old, or have a parent or guardian
                            complete bookings and purchases for you. You agree to give accurate
                            details and to keep your account secure.
                        </p>
                    ),
                },
                {
                    id: "guidance",
                    title: "Nature of our services",
                    body: (
                        <p>
                            Astrology, tarot, healing and related sessions are offered for
                            guidance, reflection and personal growth. They are not a substitute
                            for medical, psychological, legal or financial advice. No outcome is
                            guaranteed, and you remain responsible for your own decisions.
                        </p>
                    ),
                },
                {
                    id: "bookings",
                    title: "Sessions and workshops",
                    body: (
                        <ul>
                            <li>A booking or registration is confirmed once you receive confirmation on screen or by email.</li>
                            <li>Please arrive or join on time. Late arrivals may shorten your session.</li>
                            <li>Cancellations follow our <Link href="/returns">Returns and refunds</Link> policy.</li>
                            <li>Sessions and workshops must not be recorded without permission.</li>
                        </ul>
                    ),
                },
                {
                    id: "orders",
                    title: "Products and orders",
                    body: (
                        <p>
                            Prices are shown in Indian rupees and include applicable taxes unless
                            stated. We may cancel an order if an item is out of stock or a price
                            was shown in error, and will refund you in full. Natural products
                            such as rudraksha and crystals vary in colour, size and pattern, so
                            photos are a guide. See <Link href="/shipping">Shipping</Link> and{" "}
                            <Link href="/returns">Returns</Link> for delivery and refunds.
                        </p>
                    ),
                },
                {
                    id: "ip",
                    title: "Content and intellectual property",
                    body: (
                        <p>
                            All text, images, designs and branding on this site belong to {name}{" "}
                            or its licensors. You may not copy, resell or reuse them without
                            written permission.
                        </p>
                    ),
                },
                {
                    id: "conduct",
                    title: "Acceptable use",
                    body: (
                        <p>
                            Do not misuse the site, attempt to disrupt it, or use it for anything
                            unlawful. We may suspend accounts that break these terms.
                        </p>
                    ),
                },
                {
                    id: "liability",
                    title: "Limits of liability",
                    body: (
                        <p>
                            To the extent allowed by law, {name} is not liable for indirect or
                            consequential losses arising from use of the site, sessions or
                            products. Nothing here limits rights you have under applicable
                            consumer law.
                        </p>
                    ),
                },
                {
                    id: "changes",
                    title: "Changes to these terms",
                    body: (
                        <p>
                            We may update these terms from time to time. The date at the top of
                            the page shows when they last changed. Continued use of the site
                            means you accept the updated terms.
                        </p>
                    ),
                },
                {
                    id: "contact",
                    title: "Contact",
                    body: (
                        <p>
                            Questions about these terms? Email{" "}
                            <a href={`mailto:${contact.email}`}>{contact.email}</a> or use the{" "}
                            <Link href="/contact">contact page</Link>.
                        </p>
                    ),
                },
            ]}
        />
    )
}