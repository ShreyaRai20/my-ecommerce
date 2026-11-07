import Categories from "@/components/storefront/landing-page/categories";
import FeaturedProducts from "@/components/storefront/landing-page/featured-products";
import Hero from "@/components/storefront/landing-page/hero";
import Sessions from "@/components/storefront/sessions/sessions";

export default function Home() {
  return (
    <>
      <Hero />
      <div className="flex flex-col gap-12">
        <Sessions />
        <Categories />
        <FeaturedProducts />
      </div>
    </>
  );
}
