import Categories from "@/components/storefront/landing-page/categories";
import FeaturedProducts from "@/components/storefront/landing-page/featured-products";
import Hero from "@/components/storefront/landing-page/hero";
import Sessions from "@/components/storefront/sessions/sessions";
import { Suspense } from "react";

export default function Home() {
  return (
    <>
      <Hero />
      <div className="space-y-12">
        <Suspense fallback={<div className="mx-auto h-96 max-w-7xl animate-pulse rounded-2xl bg-muted px-4 sm:px-6" />}>
          <Sessions />
        </Suspense>
        <Categories />
        <FeaturedProducts />
      </div>
    </>
  );
}
