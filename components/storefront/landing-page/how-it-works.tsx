
import { Stagger, StaggerItem } from "../../common/motion"
import SectionHeading from "./section-heading"

const steps = [
    { title: "Choose a session", text: "Browse what is on offer and pick the one you need." },
    { title: "Pick a time", text: "Only open times are shown, so there is no clash." },
    { title: "Confirm", text: "Sign in, add your details and you are booked." },
]

export default function HowItWorks() {
    return (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHeading kicker="How it works" title="Booking takes a minute" />
            <Stagger className="grid gap-8 md:grid-cols-3">
                {steps.map((s, i) => (
                    <StaggerItem key={s.title} className="flex items-start gap-4">
                        <span
                            aria-hidden
                            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary font-heading text-xl font-bold text-primary-foreground"
                        >
                            {i + 1}
                        </span>
                        <div>
                            <h3 className="text-lg font-semibold">
                                <span className="sr-only">Step {i + 1}: </span>
                                {s.title}
                            </h3>
                            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
                        </div>
                    </StaggerItem>
                ))}
            </Stagger>
        </section>
    )
}