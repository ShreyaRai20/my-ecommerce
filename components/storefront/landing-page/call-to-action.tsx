import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Reveal } from "../../common/motion"

export default function CallToAction() {
    return (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
            <Reveal className="rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground md:py-16">
                <h2 className="font-heading text-3xl font-bold md:text-4xl">Ready when you are</h2>
                <p className="mx-auto mt-3 max-w-md opacity-90">Choose a session or join the next workshop.</p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Button
                        size="lg"
                        className="h-12 bg-background px-6 text-foreground hover:bg-background/90"
                        nativeButton={false}
                        render={<Link href="/sessions" />}
                    >
                        Book a session
                    </Button>
                    <Button
                        size="lg"
                        variant="ghost"
                        className="h-12 border border-primary-foreground/60 px-6 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                        nativeButton={false}
                        render={<Link href="/workshops" />}
                    >
                        See workshops
                    </Button>
                </div>
            </Reveal>
        </section>
    )
}