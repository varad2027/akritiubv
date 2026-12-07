"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { Reveal } from "@/components/motion/CosmicReveal";
import { SPONSORS_CONFIG } from "@/data/sponsors";

/**
 * Editorial Sponsors Section (`#home-sponsors`).
 * Presents verified sponsor & alliance status with understated clarity.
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
      className="section-anchor relative z-10 border-t border-white/[0.08] bg-[#06070B] px-5 py-20 sm:px-8 sm:py-24 lg:px-12"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5 space-y-3">
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#7D859C]">
            04 — Sponsors & Partners
          </p>
          <h2
            id="editorial-sponsors-heading"
            className="font-display text-3xl font-bold tracking-tight text-[#F5F4F0] sm:text-4xl"
          >
            {SPONSORS_CONFIG.heading}
          </h2>
          <p className="text-sm leading-relaxed text-[#9CA3B8] sm:text-base">
            {SPONSORS_CONFIG.subheading}
          </p>
        </Reveal>

        <Reveal delay={0.06} className="lg:col-span-7">
          <div className="border-t border-b border-white/[0.09] py-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#38BDF8]">
              Partner Roster Status
            </p>
            <h3 className="mt-2 font-display text-xl font-semibold text-[#F5F4F0] sm:text-2xl">
              {SPONSORS_CONFIG.pendingTitle}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#A8B0C2] sm:text-base">
              {SPONSORS_CONFIG.pendingMessage}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <Link
                href="/universe#sponsors"
                onClick={(e) => handleWarpClick("/universe#sponsors", e)}
                className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#F5F4F0] underline decoration-white/25 underline-offset-8 transition-colors hover:decoration-white"
              >
                <span>View Alliances</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                onClick={(e) => handleWarpClick("/contact", e)}
                className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#9CA3B8] transition-colors hover:text-[#F5F4F0]"
              >
                <span>Partner Inquiries</span>
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
