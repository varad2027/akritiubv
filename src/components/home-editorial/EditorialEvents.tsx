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
 * Presents all eight confirmed competitions in a 4-column architectural
 * exhibition grid where each card showcases its bespoke schematic `<EventMotif />`
 * artwork, clear typography, and refined hover/warp transitions.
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
      className="section-anchor relative z-10 border-t border-white/[0.08] bg-gradient-to-b from-[#05070E] to-[#080B14] px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#38BDF8]">
                <span>01 / 05</span>
                <span className="h-px w-6 bg-[#38BDF8]/40" aria-hidden="true" />
                <span>Competitions</span>
              </div>
              <h2
                id="editorial-events-heading"
                className="font-display text-3xl font-bold tracking-[-0.025em] text-[#F5F6FA] sm:text-4xl lg:text-[2.75rem]"
              >
                Eight Confirmed Events
              </h2>
              <p className="text-sm leading-relaxed text-[#A1B0C8] sm:text-base">
                The flagship competitive line-up for {SITE_INFO.name} at{" "}
                {SITE_INFO.institution}. Individual formats, rules, and schedules remain marked TBA pending official release.
              </p>
            </div>

            <Link
              href="/events"
              onClick={(e) => handleWarpClick("/events", "#38BDF8", "#7C3AED", e)}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2.5 self-start rounded-full border border-white/15 bg-[#0A0E1C] px-5 py-2.5 text-sm font-medium text-[#E2E8F0] transition-colors hover:border-white/35 hover:text-white lg:self-auto"
            >
              <span>Constellation & Schedule</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <SectionReveal>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {CONFIRMED_EVENTS.map((evt, idx) => {
              const primary = evt.constellationPosition.accentColor;
              const secondary = evt.visualIdentity.secondaryColor;
              return (
                <Link
                  key={evt.id}
                  href={`/events/${evt.slug}`}
                  onMouseEnter={() => prefetchEventSlug(evt.slug)}
                  onFocus={() => prefetchEventSlug(evt.slug)}
                  onClick={(e) =>
                    handleWarpClick(`/events/${evt.slug}`, primary, secondary, e)
                  }
                  className="focus-ring-nebula group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0A0E19]/90 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-white/25 hover:bg-[#0E1324] sm:min-h-[230px] sm:p-6"
                >
                  {/* Subtle Top Radial Atmosphere Tinted Per Competition */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full opacity-20 blur-2xl transition-opacity duration-500 group-hover:opacity-45"
                    style={{
                      background: `radial-gradient(circle, ${primary} 0%, transparent 70%)`,
                    }}
                  />

                  {/* Top Row: Structural Index & Signature Accent Bar */}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="font-mono text-xs tabular-nums tracking-[0.14em] text-[#7E8FA6]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span
                      className="h-1.5 w-6 rounded-full opacity-65 transition-all duration-300 group-hover:w-9 group-hover:opacity-100"
                      style={{ backgroundColor: primary }}
                      aria-hidden="true"
                    />
                  </div>

                  {/* Centerpiece Bespoke Graphic Motif */}
                  <div className="relative z-10 my-4 flex items-center justify-center py-2">
                    <div className="h-24 w-36 transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none">
                      <EventMotif
                        motif={evt.visualIdentity.motif}
                        primaryColor={primary}
                        secondaryColor={secondary}
                        className="h-full w-full opacity-85 transition-opacity duration-300 group-hover:opacity-100"
                      />
                    </div>
                  </div>

                  {/* Bottom Editorial Title & Portal Affordance */}
                  <div className="relative z-10 flex items-end justify-between gap-3 border-t border-white/[0.07] pt-3.5">
                    <div className="min-w-0">
                      <h3 className="font-display text-lg font-semibold leading-snug text-[#F5F6FA] transition-colors group-hover:text-white">
                        {evt.name}
                      </h3>
                    </div>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[#7E8FA6] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
