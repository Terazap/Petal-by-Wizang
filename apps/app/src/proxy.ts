import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/api/webhooks/dodo(.*)",
  "/api/health(.*)",
]);

const hasClerkEnv = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.startsWith("pk_") &&
    !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.includes("...") &&
    process.env.CLERK_SECRET_KEY?.startsWith("sk_") &&
    !process.env.CLERK_SECRET_KEY?.includes("...")
);

const clerkHandler = clerkMiddleware(async (authFn, req) => {
  if (!isPublicRoute(req)) {
    await authFn.protect();
  }
});

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  if (!hasClerkEnv) {
    return NextResponse.next();
  }
  return clerkHandler(req, event);
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
