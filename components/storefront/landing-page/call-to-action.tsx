import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Reveal } from "@/components/common/motion"
import { Starfield } from "./starfield"

export default function CallToAction() {
    return (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
            {/* "dark" = night-sky band, also in light mode */}
            <div className="dark relative isolate overflow-hidden rounded-3xl bg-background px-6 py-14 text-center text-foreground md:py-20">
                <Starfield count={45} seed={21} />
                <Reveal className="relative z-10">
                    <h2 className="font-heading text-3xl font-bold md:text-5xl">Ready when you are</h2>
                    <p className="mx-auto mt-3 max-w-md text-muted-foreground">Choose a session or join the next workshop.</p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Button size="lg" className="h-12 px-6" nativeButton={false} render={<Link href="/sessions" />}>
                            Book a session
                        </Button>
                        <Button
                            size="lg"
                            variant="outline"
                            className="h-12 px-6"
                            nativeButton={false}
                            render={<Link href="/workshops" />}
                        >
                            See workshops
                        </Button>
                    </div>
                </Reveal>
            </div>
        </section>
    )
}