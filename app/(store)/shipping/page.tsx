import Link from "next/link"
import { formatRupees, siteConfig } from "@/lib/site"
import { LegalPage } from "@/components/storefront/page-shell"

export const metadata = { title: "Shipping" }

const { shipping, contact } = siteConfig

export default function ShippingPage() {
    return (
        <LegalPage
            eyebrow="Help"
            title="Shipping"
            intro="How and when your order reaches you."
            sections={[
                {
                    id: "processing",
                    title: "Order processing",
                    body: (
                        <p>
                            Orders are packed and handed to the courier within{" "}
                            <strong>{shipping.processing}</strong> of payment. You will get an
                            email once your order has shipped. Orders placed on weekends or
                            public holidays are processed on the next working day.
                        </p>
                    ),
                },
                {
                    id: "delivery",
                    title: "Delivery times",
                    body: (
                        <p>
                            Standard delivery within India takes{" "}
                            <strong>{shipping.delivery}</strong> after dispatch. Remote
                            locations can take a little longer. Delivery times are estimates
                            and can be affected by courier delays, weather and festivals.
                        </p>
                    ),
                },
                {
                    id: "charges",
                    title: "Shipping charges",
                    body: (
                        <ul>
                            <li>
                                Orders over <strong>{formatRupees(shipping.freeOver)}</strong>{" "}
                                ship free.
                            </li>
                            <li>
                                Orders below that pay a flat fee of{" "}
                                <strong>{formatRupees(shipping.flatFee)}</strong>.
                            </li>
                            <li>The exact amount is shown at checkout before you pay.</li>
                        </ul>
                    ),
                },
                {
                    id: "tracking",
                    title: "Tracking your order",
                    body: (
                        <p>
                            Once your order ships we send a tracking link by email. You can also
                            see the status of every order under{" "}
                            <Link href="/orders">My orders</Link> in your account menu.
                        </p>
                    ),
                },
                {
                    id: "damaged",
                    title: "Damaged or missing parcels",
                    body: (
                        <p>
                            If your parcel arrives damaged, or has not arrived within the
                            expected time, write to{" "}
                            <a href={`mailto:${contact.email}`}>{contact.email}</a> with your
                            order number and a photo if there is damage. We will sort it out
                            quickly. See our <Link href="/returns">Returns</Link> page for
                            refunds and replacements.
                        </p>
                    ),
                },
                {
                    id: "sessions",
                    title: "Sessions and workshops",
                    body: (
                        <p>
                            Sessions and workshops are not shipped. Booking details and joining
                            instructions are shown in your account under My bookings and My
                            workshops.
                        </p>
                    ),
                },
            ]}
        />
    )
}