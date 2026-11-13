import { Suspense } from "react"
import { MotionProvider } from "@/components/common/motion"
import About from "@/components/storefront/landing-page/about"
import CallToAction from "@/components/storefront/landing-page/call-to-action"
import Categories from "@/components/storefront/landing-page/categories"
import FeaturedProducts from "@/components/storefront/landing-page/featured-products"
import Hero from "@/components/storefront/landing-page/hero"
import HowItWorks from "@/components/storefront/landing-page/how-it-works"
import UpcomingWorkshops from "@/components/storefront/landing-page/upcoming-workshops"
import Ways from "@/components/storefront/landing-page/ways"
import Sessions from "@/components/storefront/sessions/sessions"

function SectionSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <div className="h-96 animate-pulse rounded-2xl bg-muted" />
    </div>
  )
}

export default function Home() {
  return (
    <MotionProvider>
      <Hero />
      <div className="space-y-16 pb-16 md:space-y-24 md:pb-24">
        <Ways />
        <Suspense fallback={<SectionSkeleton />}>
          <UpcomingWorkshops />
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <Sessions />
        </Suspense>
        <HowItWorks />
        <Categories />
        <FeaturedProducts />
        <About />
        <CallToAction />
      </div>
    </MotionProvider>
  )
}