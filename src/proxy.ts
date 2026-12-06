import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { CONFIRMED_EVENTS } from "@/data/events";

const VALID_EVENT_SLUGS = new Set(CONFIRMED_EVENTS.map((event) => event.slug));

/**
 * Ensures unknown /events/[slug] paths receive a real HTTP 404 status before
 * Next.js 16 Partial Prerendering flushes a 200 streaming fallback shell,
 * while leaving all eight valid prerendered event routes untouched.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/events/")) {
    return NextResponse.next();
  }

  const segment = pathname.slice("/events/".length).replace(/\/+$/, "");

  if (!segment || segment.includes("/") || !VALID_EVENT_SLUGS.has(segment)) {
    return NextResponse.rewrite(new URL("/_not-found", request.url), {
      status: 404,
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/events/:path+",
};
