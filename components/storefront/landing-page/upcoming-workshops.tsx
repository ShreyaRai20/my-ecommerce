import { getUpcomingWorkshops } from "@/lib/store-workshops"
import WorkshopCard from "@/components/workshops/workshop-card"
import SectionHeading from "./section-heading"
import { Stagger, StaggerItem } from "../../common/motion"

export default async function UpcomingWorkshops() {
    const workshops = (await getUpcomingWorkshops()).slice(0, 3)
    if (workshops.length === 0) return null

    return (
        <section className="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHeading
                kicker="Workshops"
                title="Upcoming workshops"
                description="Learn with a small group."
                href="/workshops"
                linkLabel="All workshops"
            />
            <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {workshops.map((w) => (
                    <StaggerItem key={w.id}>
                        <WorkshopCard w={w} />
                    </StaggerItem>
                ))}
            </Stagger>
        </section>
    )
}