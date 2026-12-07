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
 * Presents organizing team visibility honestly and cleanly prior to footer.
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
      className="section-anchor relative z-10 border-t border-white/[0.08] bg-[#080A11] px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5 space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#7D859C]">
            05 — Team
          </p>
          <h2
            id="editorial-team-heading"
            className="font-display text-3xl font-bold tracking-tight text-[#F5F4F0] sm:text-4xl"
          >
            {TEAM_CONFIG.heading}
          </h2>
          <p className="text-sm leading-relaxed text-[#9CA3B8] sm:text-base">
            {TEAM_CONFIG.subheading}
          </p>
        </Reveal>

        <Reveal delay={0.06} className="lg:col-span-7 space-y-6">
          <div className="border-l-2 border-[#C4B5FD]/40 pl-5 sm:pl-7">
            <h3 className="font-display text-xl font-semibold text-[#F5F4F0] sm:text-2xl">
              {TEAM_CONFIG.pendingTitle}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#A8B0C2] sm:text-base">
              {TEAM_CONFIG.pendingMessage}
            </p>
            <p className="mt-4 font-mono text-[11px] leading-relaxed text-[#7D859C]">
              {SITE_INFO.registrationNotice}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/universe#team"
              onClick={(e) => handleWarpClick("/universe#team", e)}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full bg-[#F5F4F0] px-6 py-2.5 text-sm font-semibold text-[#06070B] transition-colors hover:bg-white"
            >
              <span>Organizing Constellation</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              onClick={(e) => handleWarpClick("/contact", e)}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-6 py-2.5 text-sm font-medium text-[#E2E4EB] transition-colors hover:border-white/35 hover:text-white"
            >
              <span>Contact Inquiry Desk</span>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
