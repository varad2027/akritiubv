"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { Reveal } from "@/components/motion/CosmicReveal";
import { TEAM_CONFIG } from "@/data/team";
import { SITE_INFO } from "@/lib/navigation";

/**
 * Editorial Team Section (`#home-team`).
 * Concludes the main editorial flow prior to the global footer,
 * pairing verified `TEAM_CONFIG` disclosures with a serene organizing constellation SVG.
 */
export function EditorialTeam() {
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
      accentColor: "#A855F7",
      secondaryColor: "#38BDF8",
    });
  };

  return (
    <section
      id="home-team"
      aria-labelledby="editorial-team-heading"
      className="section-anchor relative z-10 border-t border-white/[0.08] bg-gradient-to-b from-[#060810] to-[#05070E] px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left: Team Narrative & Festival Conclusion */}
        <Reveal className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#DDD6FE]">
            <span>05 / 05</span>
            <span className="h-px w-6 bg-[#DDD6FE]/40" aria-hidden="true" />
            <span>Organizing Team</span>
          </div>

          <h2
            id="editorial-team-heading"
            className="font-display text-3xl font-bold tracking-[-0.025em] text-[#F5F6FA] sm:text-4xl lg:text-[2.75rem]"
          >
            {TEAM_CONFIG.heading}
          </h2>

          <p className="text-base font-medium text-[#CBD5E1] sm:text-lg">
            {TEAM_CONFIG.subheading}
          </p>

          <div className="rounded-2xl border border-white/[0.09] bg-[#0A0E19]/80 p-6 sm:p-7">
            <h3 className="font-display text-lg font-semibold text-[#F5F6FA] sm:text-xl">
              {TEAM_CONFIG.pendingTitle}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#A1B0C8] sm:text-base">
              {TEAM_CONFIG.pendingMessage}
            </p>
            <p className="mt-4 border-t border-white/[0.08] pt-4 font-mono text-[11px] leading-relaxed text-[#7E8FA6]">
              {SITE_INFO.registrationNotice}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              href="/universe#team"
              onClick={(e) => handleWarpClick("/universe#team", e)}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-[#0A0E1C] px-6 py-2.5 text-sm font-medium text-[#F5F6FA] transition-colors hover:border-white/35 hover:text-white"
            >
              <span>Explore Human Constellation</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              onClick={(e) => handleWarpClick("/contact", e)}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 px-3 py-2 text-sm font-medium text-[#A1B0C8] underline decoration-white/20 underline-offset-8 transition-colors hover:text-white hover:decoration-white"
            >
              <span>Contact Inquiry Desk</span>
            </Link>
          </div>
        </Reveal>

        {/* Right: Serene Council Constellation Emblem */}
        <Reveal delay={0.08} className="lg:col-span-5">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-white/[0.09] bg-[#090D18]/85 p-8 sm:p-10">
            <svg
              viewBox="0 0 320 220"
              aria-hidden="true"
              className="h-48 w-full max-w-[300px]"
            >
              {/* Soft Connecting Filaments */}
              <line x1="160" y1="42" x2="78" y2="110" stroke="rgba(168,85,247,0.35)" strokeWidth="1.2" />
              <line x1="160" y1="42" x2="242" y2="110" stroke="rgba(56,189,248,0.35)" strokeWidth="1.2" />
              <line x1="78" y1="110" x2="160" y2="176" stroke="rgba(56,189,248,0.28)" strokeWidth="1.2" />
              <line x1="242" y1="110" x2="160" y2="176" stroke="rgba(168,85,247,0.28)" strokeWidth="1.2" />
              <line x1="78" y1="110" x2="242" y2="110" stroke="rgba(244,246,251,0.14)" strokeWidth="1" strokeDasharray="4 5" />

              {/* Center Focal Anchor */}
              <circle cx="160" cy="110" r="32" fill="rgba(168,85,247,0.08)" stroke="rgba(221,214,254,0.25)" strokeWidth="1" />
              <circle cx="160" cy="110" r="6" fill="#DDD6FE" />

              {/* Organizing Lattice Nodes */}
              <circle cx="160" cy="42" r="5" fill="#38BDF8" />
              <circle cx="78" cy="110" r="5" fill="#A855F7" />
              <circle cx="242" cy="110" r="5" fill="#38BDF8" />
              <circle cx="160" cy="176" r="5" fill="#F97316" />
            </svg>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.22em] text-[#7E8FA6]">
              Organizing Council · {SITE_INFO.institution}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
