import Link from "next/link"
import { cancelNotice } from "@/lib/constants/bookings"
import { siteConfig } from "@/lib/site"
import { LegalPage } from "@/components/storefront/page-shell"

export const metadata = { title: "Returns and refunds" }

const { returns, contact } = siteConfig

export default function ReturnsPage() {
    return (
        <LegalPage
            eyebrow="Help"
            title="Returns and refunds"
            intro="If something is not right, we will make it right."
            sections={[
                {
                    id: "products",
                    title: "Returning a product",
                    body: (
                        <>
                            <p>
                                You can return most unused products within{" "}
                                <strong>{returns.windowDays} days</strong> of delivery. To
                                qualify, the item must be:
                            </p>
                            <ul>
                                <li>Unused and in its original packaging</li>
                                <li>Accompanied by your order number</li>
                            </ul>
                        </>
                    ),
                },
                {
                    id: "not-returnable",
                    title: "What cannot be returned",
                    body: (
                        <ul>
                            <li>Items that have been used, energised or personalised for you</li>
                            <li>Products damaged through misuse after delivery</li>
                            <li>Gift cards and digital items</li>
                        </ul>
                    ),
                },
                {
                    id: "how",
                    title: "How to start a return",
                    body: (
                        <ul>
                            <li>
                                Email <a href={`mailto:${contact.email}`}>{contact.email}</a> with
                                your order number and the reason.
                            </li>
                            <li>We reply with return instructions and the address to send it to.</li>
                            <li>Pack the item securely and ship it back.</li>
                            <li>We inspect it and confirm your refund or replacement.</li>
                        </ul>
                    ),
                },
                {
                    id: "refunds",
                    title: "Refunds",
                    body: (
                        <p>
                            Approved refunds go back to your original payment method within{" "}
                            <strong>{returns.refundTime}</strong> of us receiving the item. Your
                            bank may take a few extra days to show it.
                        </p>
                    ),
                },
                {
                    id: "damaged",
                    title: "Damaged or wrong items",
                    body: (
                        <p>
                            If your order arrives damaged or incorrect, contact us within 48
                            hours of delivery with a photo. We will send a replacement or refund
                            in full, including shipping.
                        </p>
                    ),
                },
                {
                    id: "sessions",
                    title: "Sessions",
                    body: (
                        <p>
                            You can cancel a booked session up to <strong>{cancelNotice()}</strong>{" "}
                            before it starts from <Link href="/bookings">My bookings</Link>. Late
                            cancellations and missed sessions may not be eligible for a refund.
                            If we need to cancel, you get a full refund or a new time.
                        </p>
                    ),
                },
                {
                    id: "workshops",
                    title: "Workshops",
                    body: (
                        <p>
                            You can cancel a workshop registration any time before the first day
                            starts from <Link href="/my-workshops">My workshops</Link>. If we
                            cancel or reschedule a workshop, you can transfer to the new date or
                            receive a full refund.
                        </p>
                    ),
                },
            ]}
        />
    )
}