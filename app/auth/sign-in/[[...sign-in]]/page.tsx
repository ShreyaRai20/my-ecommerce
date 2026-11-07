// app/auth/sign-in/[[...sign-in]]/page.tsx
import Link from "next/link";
import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";
import { ArrowLeft, Moon } from "lucide-react";

export default function SignInPage() {
    return (
        <main className="grid min-h-dvh lg:grid-cols-2">
            {/* Brand panel */}
            <aside className="relative hidden flex-col justify-between overflow-hidden border-r bg-accent/40 p-12 lg:flex">
                <div className="flex flex-col gap-6">
                    <Link href="/" className="flex w-fit items-center gap-2 font-heading text-xl font-bold">
                        <Moon className="size-8 fill-primary text-primary" aria-hidden />
                        Dr. Geetanjali Saxena
                    </Link>
                </div>

                <div className="max-w-md">
                    <h1 className="font-heading text-4xl font-bold leading-tight">
                        Welcome back to your practice
                    </h1>
                    <p className="mt-4 text-muted-foreground">
                        Sign in to book sessions, track your orders and save your favourite
                        rudraksh, crystals and oracle cards.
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

                <Suspense fallback={<SignInSkeleton />}>
                    <SignIn
                        path="/auth/sign-in"
                        signUpUrl="/auth/sign-up"
                        fallbackRedirectUrl="/"
                    />
                </Suspense>
            </section>
        </main>
    );
}

function SignInSkeleton() {
    return (
        <div className="h-[28rem] w-full max-w-md animate-pulse rounded-2xl border border-border bg-card" />
    );
}