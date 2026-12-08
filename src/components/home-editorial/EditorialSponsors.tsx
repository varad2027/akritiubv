"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { Reveal } from "@/components/motion/CosmicReveal";
import { SPONSORS_CONFIG } from "@/data/sponsors";

const ALLIANCE_TRACKS = [
  {
    code: "TIER 01",
    title: "Title & Principal Alliances",
    status: "Awaiting Confirmation",
  },
  {
    code: "TIER 02",
    title: "Technical & Knowledge Partners",
    status: "Awaiting Confirmation",
  },
  {
    code: "TIER 03",
    title: "Ecosystem & Campus Collaborators",
    status: "Awaiting Confirmation",
  },
] as const;

/**
 * Editorial Sponsors Section (`#home-sponsors`).
 * Presents an intentional institutional alliance prospectus alongside
 * verified `SPONSORS_CONFIG` status without fabricating external brands or logos.
 */
export function EditorialSponsors() {
  const { navigateWithWarp } = usePageTransition();

  const handleWarpClick = (
    href: string,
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
      accentColor: "#38BDF8",
      secondaryColor: "#7C3AED",
    });
  };

  return (
    <section
      id="home-sponsors"
      aria-labelledby="editorial-sponsors-heading"
      className="section-anchor relative z-10 border-t border-white/[0.08] bg-gradient-to-b from-[#080B15] to-[#060810] px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 gap-10 rounded-3xl border border-white/[0.09] bg-[#0A0E19]/85 p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12">
          <Reveal className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#38BDF8]">
                <span>04 / 05</span>
                <span className="h-px w-6 bg-[#38BDF8]/40" aria-hidden="true" />
                <span>Sponsors & Partners</span>
              </div>
              <h2
                id="editorial-sponsors-heading"
                className="font-display text-3xl font-bold tracking-[-0.025em] text-[#F5F6FA] sm:text-4xl"
              >
                {SPONSORS_CONFIG.heading}:{" "}
                <span className="text-[#B4C0D3] font-medium">
                  {SPONSORS_CONFIG.pendingTitle}
                </span>
              </h2>
              <p className="text-sm leading-relaxed text-[#A1B0C8] sm:text-base">
                {SPONSORS_CONFIG.subheading} {SPONSORS_CONFIG.pendingMessage}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href="/contact"
                onClick={(e) => handleWarpClick("/contact", e)}
                className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full bg-[#F5F6FA] px-6 py-2.5 text-sm font-semibold text-[#05070E] transition-colors hover:bg-white"
              >
                <span>Partner Inquiries</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/universe#sponsors"
                onClick={(e) => handleWarpClick("/universe#sponsors", e)}
                className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-[#E2E8F0] transition-colors hover:border-white/35 hover:text-white"
              >
                <span>Inspect Alliance Tracks</span>
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="lg:col-span-6">
            <div className="divide-y divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-[#060912]/90">
              {ALLIANCE_TRACKS.map((track) => (
                <div
                  key={track.code}
                  className="flex flex-col justify-between gap-2 px-5 py-5 sm:flex-row sm:items-center sm:px-6"
                >
                  <div>
                    <span className="font-mono text-[10px] tracking-[0.18em] text-[#7E8FA6]">
                      {track.code}
                    </span>
                    <h3 className="mt-0.5 font-display text-base font-semibold text-[#F5F6FA]">
                      {track.title}
                    </h3>
                  </div>
                  <span className="self-start rounded-full border border-white/[0.1] bg-white/[0.03] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#94A3B8] sm:self-center">
                    {track.status}
                  </span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
