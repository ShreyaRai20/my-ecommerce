import Link from "next/link"
import { siteConfig } from "@/lib/site"
import { LegalPage } from "@/components/storefront/page-shell"

export const metadata = { title: "Privacy policy" }

const { name, contact } = siteConfig

export default function PrivacyPage() {
    return (
        <LegalPage
            eyebrow="Legal"
            title="Privacy policy"
            intro={`Your details are personal, and so are the questions you bring to a session. This page explains what ${name} collects and how it is used.`}
            sections={[
                {
                    id: "collect",
                    title: "What we collect",
                    body: (
                        <ul>
                            <li><strong>Account details:</strong> name, email and sign-in information.</li>
                            <li><strong>Bookings and registrations:</strong> the sessions or workshops you book, your phone number, and any notes you add.</li>
                            <li><strong>Orders:</strong> delivery address, contact details and items purchased.</li>
                            <li><strong>Messages:</strong> anything you send through the contact form.</li>
                            <li><strong>Technical data:</strong> basic device and usage information needed to run the site.</li>
                        </ul>
                    ),
                },
                {
                    id: "use",
                    title: "How we use it",
                    body: (
                        <ul>
                            <li>To deliver your sessions, workshops and orders.</li>
                            <li>To send confirmations and important updates about your bookings.</li>
                            <li>To reply to your questions.</li>
                            <li>To keep the site secure and working properly.</li>
                        </ul>
                    ),
                },
                {
                    id: "sharing",
                    title: "Who we share it with",
                    body: (
                        <p>
                            We never sell your personal information. We share only what is needed
                            with trusted providers that help us run the service, such as
                            authentication, hosting and database, file storage, payment and
                            courier providers. They may only use your data to provide their
                            service to us.
                        </p>
                    ),
                },
                {
                    id: "session-privacy",
                    title: "Privacy of your sessions",
                    body: (
                        <p>
                            What you share in a session stays between you and your practitioner.
                            We do not publish it or use it for marketing.
                        </p>
                    ),
                },
                {
                    id: "cookies",
                    title: "Cookies",
                    body: (
                        <p>
                            We use essential cookies to keep you signed in and to remember
                            preferences such as light or dark mode. We do not use cookies to
                            track you across other sites.
                        </p>
                    ),
                },
                {
                    id: "retention",
                    title: "How long we keep it",
                    body: (
                        <p>
                            We keep your information for as long as your account is active or as
                            needed to provide services, resolve disputes and meet legal
                            obligations such as tax records.
                        </p>
                    ),
                },
                {
                    id: "rights",
                    title: "Your choices and rights",
                    body: (
                        <p>
                            You can ask to see, correct or delete the personal information we
                            hold about you. Email{" "}
                            <a href={`mailto:${contact.email}`}>{contact.email}</a> and we will
                            respond within a reasonable time. You can update most account details
                            yourself from the account menu.
                        </p>
                    ),
                },
                {
                    id: "security",
                    title: "Security",
                    body: (
                        <p>
                            We use reasonable technical and organisational measures to protect
                            your data. No system is completely secure, so please use a strong,
                            unique password.
                        </p>
                    ),
                },
                {
                    id: "children",
                    title: "Children",
                    body: (
                        <p>
                            Our services are not directed at children under 18, and we do not
                            knowingly collect their data without a parent or guardian.
                        </p>
                    ),
                },
                {
                    id: "changes",
                    title: "Changes and contact",
                    body: (
                        <p>
                            We may update this policy and will change the date above when we do.
                            Questions? Reach us through the{" "}
                            <Link href="/contact">contact page</Link>.
                        </p>
                    ),
                },
            ]}
        />
    )
}