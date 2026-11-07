// app/auth/sign-up/[[...sign-up]]/page.tsx
import { Suspense } from "react";
import { SignUp } from "@clerk/nextjs";
import { ArrowLeft, Moon } from "lucide-react";
import Link from "next/link";

export default function SignUpPage() {
    return (
        <main className="grid min-h-dvh lg:grid-cols-2">
            {/* Brand panel */}
            <aside className="relative hidden flex-col justify-between overflow-hidden border-r bg-accent/40 p-12 lg:flex">
                <Moon className="size-10 fill-primary text-primary" aria-hidden />

                <div className="max-w-md">
                    <h1 className="font-heading text-4xl font-bold leading-tight">
                        Begin your journey
                    </h1>
                    <p className="mt-4 text-muted-foreground">
                        Create an account to book sessions, check out faster and keep track
                        of your orders, all in one place.
                    </p>
                </div>

                <p className="text-sm text-muted-foreground">
                    Astrology, tarot &amp; healing with Dr. Geetanjali Saxena
                </p>

                {/* Decorative glow */}
                <div
                    aria-hidden
                    className="pointer-events-none absolute -bottom-32 -right-32 size-96 rounded-full bg-primary/15 blur-3xl"
                />
            </aside>

            {/* Form */}
            {/* Form */}
            <section className="relative flex flex-col items-center justify-center gap-6 p-6 pt-20 sm:p-10">
                <Link
                    href="/"
                    className="absolute left-6 top-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground sm:left-10 sm:top-10"
                >
                    <ArrowLeft className="size-4" aria-hidden />
                    Back to home
                </Link>

                {/* Mobile logo (brand panel is hidden below lg) */}
                <Link
                    href="/"
                    className="flex items-center gap-2 font-heading text-lg font-bold lg:hidden"
                >
                    <Moon className="size-6 fill-primary text-primary" aria-hidden />
                    Dr. Geetanjali Saxena
                </Link>

                <Suspense fallback={<SignUpSkeleton />}>
                    <SignUp
                        path="/auth/sign-up"
                        signInUrl="/auth/sign-in"
                        fallbackRedirectUrl="/"
                    />
                </Suspense>
            </section>
        </main>
    );
}

function SignUpSkeleton() {
    return (
        <div className="h-[32rem] w-full max-w-md animate-pulse rounded-2xl border border-border bg-card" />
    );
}