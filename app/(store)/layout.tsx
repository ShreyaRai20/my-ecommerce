import { ClerkProvider } from "@clerk/nextjs";
import { ReactNode } from "react";

export default function StoreLayout({ children }: { children: ReactNode }) {
    return (
        <main>
            <ClerkProvider>
                {children}
            </ClerkProvider>
        </main>
    )
}