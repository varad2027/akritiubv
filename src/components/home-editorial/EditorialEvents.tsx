"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { EventMotif } from "@/components/events/EventMotif";
import { Reveal, SectionReveal } from "@/components/motion/CosmicReveal";
import { CONFIRMED_EVENTS } from "@/data/events";
import { SITE_INFO } from "@/lib/navigation";

/**
 * Editorial Events Section (`#home-events`).
 * Presents all eight confirmed events cleanly in a high-contrast typographic
 * directory linking directly to each dedicated `/events/[slug]` route.
 */
export function EditorialEvents() {
  const { prefetchEventSlug } = useUniverse();
  const { navigateWithWarp } = usePageTransition();

  const handleWarpClick = (
    href: string,
    accent: string,
    secondary: string,
    e: MouseEvent<HTMLAnchorElement>,
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    navigateWithWarp(href, {
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: accent,
      secondaryColor: secondary,
    });
  };

  return (
    <section
      id="home-events"
      aria-labelledby="editorial-events-heading"
      className="section-anchor relative z-10 border-t border-white/[0.08] bg-[#07090F] px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl space-y-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#38BDF8]">
                01 — Events
              </p>
              <h2
                id="editorial-events-heading"
                className="font-display text-3xl font-bold tracking-tight text-[#F5F4F0] sm:text-4xl lg:text-5xl"
              >
                Eight Confirmed Competitions
              </h2>
              <p className="text-sm leading-relaxed text-[#9CA3B8] sm:text-base">
                Confirmed line-up for {SITE_INFO.name} at {SITE_INFO.institution}. Individual event rules, venues, and schedules are marked TBA until officially released.
              </p>
            </div>

            <Link
              href="/events"
              onClick={(e) => handleWarpClick("/events", "#38BDF8", "#7C3AED", e)}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-[#E2E4EB] transition-colors hover:border-white/35 hover:text-white md:self-auto"
            >
              <span>All Events & Map</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <SectionReveal>
          <div className="grid grid-cols-1 border-t border-white/[0.09] md:grid-cols-2">
            {CONFIRMED_EVENTS.map((evt, idx) => (
              <Link
                key={evt.id}
                href={`/events/${evt.slug}`}
                onMouseEnter={() => prefetchEventSlug(evt.slug)}
                onFocus={() => prefetchEventSlug(evt.slug)}
                onClick={(e) =>
                  handleWarpClick(
                    `/events/${evt.slug}`,
                    evt.constellationPosition.accentColor,
                    evt.visualIdentity.secondaryColor,
                    e,
                  )
                }
                className={`focus-ring-nebula group flex min-h-[5.5rem] items-center justify-between gap-4 border-b border-white/[0.09] py-5 pr-2 transition-colors hover:bg-white/[0.025] md:px-5 ${
                  idx % 2 === 0 ? "md:border-r md:border-white/[0.09]" : ""
                }`}
              >
                <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                  <span className="w-6 shrink-0 font-mono text-xs tabular-nums text-[#7D859C]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#0B0E17] p-1.5 opacity-80 transition-opacity group-hover:opacity-100">
                    <EventMotif
                      motif={evt.visualIdentity.motif}
                      primaryColor={evt.constellationPosition.accentColor}
                      secondaryColor={evt.visualIdentity.secondaryColor}
                      className="h-full w-full"
                    />
                  </div>

                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-semibold text-[#F5F4F0] transition-colors group-hover:text-white sm:text-xl">
                      {evt.name}
                    </h3>
                    <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#7D859C]">
                      Details Pending
                    </p>
                  </div>
                </div>

                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[#7D859C] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F5F4F0]"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
