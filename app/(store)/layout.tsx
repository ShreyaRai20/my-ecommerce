import Navbar from "@/components/common/navbar";
import Footer from "@/components/common/footer";
import CartSync from "@/components/storefront/cart/cart-sync";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartSync />
        </>
    );
}