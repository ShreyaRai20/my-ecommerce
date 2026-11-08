// proxy.ts
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isAdminRoute = createRouteMatcher(["/admin(.*)", "/api/admin(.*)"]);

const isProtectedRoute = createRouteMatcher([
    "/checkout(.*)", // also covers /checkout/success
    "/orders(.*)",   // also covers /orders/[id]
    "/bookings(.*)", // My bookings
]);

export default clerkMiddleware(async (auth, req) => {
    if (isAdminRoute(req)) {
        // Signed out: redirects to your sign-in page (or 404s for API routes)
        await auth.protect();

        const { sessionClaims } = await auth();
        if (sessionClaims?.metadata?.role !== "admin") {
            // API routes get a 403, pages get sent home
            if (req.nextUrl.pathname.startsWith("/api")) {
                return NextResponse.json({ error: "Forbidden" }, { status: 403 });
            }
            return NextResponse.redirect(new URL("/", req.url));
        }
        return;
    }

    if (isProtectedRoute(req)) await auth.protect();
});

export const config = {
    // unchanged
    matcher: [
        '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
        '/__clerk/:path*',
        '/(api|trpc)(.*)',
    ],
};