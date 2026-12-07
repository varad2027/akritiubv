"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { Reveal } from "@/components/motion/CosmicReveal";
import { SITE_INFO } from "@/lib/navigation";

/**
 * Editorial About Section (`#home-about`).
 * Presents the origin story of AKRITI 4.0 and its NEBULA GENESIS theme
 * with quiet typographic authority and verified ICT MARJ details.
 */
export function EditorialAbout() {
  const { navigateWithWarp } = usePageTransition();

  const handleWarpClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    navigateWithWarp("/universe#about", {
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#F97316",
      secondaryColor: "#A855F7",
    });
  };

  return (
    <section
      id="home-about"
      aria-labelledby="editorial-about-heading"
      className="section-anchor relative z-10 border-t border-white/[0.08] bg-[#090B12] px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-4 space-y-6">
          <div className="space-y-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#38BDF8]">
              03 — About AKRITI
            </p>
            <h2
              id="editorial-about-heading"
              className="font-display text-3xl font-bold tracking-tight text-[#F5F4F0] sm:text-4xl"
            >
              The Origin Story
            </h2>
          </div>

          <dl className="divide-y divide-white/[0.08] border-t border-b border-white/[0.08]">
            <div className="flex items-center justify-between py-3 text-sm">
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7D859C]">
                Festival
              </dt>
              <dd className="font-medium text-[#F5F4F0]">{SITE_INFO.name}</dd>
            </div>
            <div className="flex items-center justify-between py-3 text-sm">
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7D859C]">
                Theme
              </dt>
              <dd className="font-medium text-[#C4B5FD]">{SITE_INFO.theme}</dd>
            </div>
            <div className="flex items-center justify-between py-3 text-sm">
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7D859C]">
                Organizer
              </dt>
              <dd className="font-medium text-[#F5F4F0]">
                {SITE_INFO.institution}
              </dd>
            </div>
            <div className="flex items-center justify-between py-3 text-sm">
              <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7D859C]">
                Dates
              </dt>
              <dd className="font-mono text-xs text-[#A8B0C2]">
                {SITE_INFO.datesLabel}
              </dd>
            </div>
          </dl>
        </Reveal>

        <Reveal delay={0.08} className="lg:col-span-8 flex flex-col justify-between space-y-6">
          <div className="space-y-6">
            <p className="font-display text-2xl font-medium leading-snug tracking-tight text-[#F5F4F0] sm:text-3xl">
              {SITE_INFO.name} is the technical festival organized by{" "}
              {SITE_INFO.institution}—a gathering space designed for technical curiosity, friendly competition, and collaborative problem-solving across disciplines.
            </p>
            <p className="max-w-2xl text-base leading-relaxed text-[#A8B0C2]">
              {SITE_INFO.theme} draws from stellar birth: the moment dispersed matter coalesces under gravity to ignite a newborn star. It frames the festival as an origin point where engineering, science, and creativity converge.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/universe#about"
              onClick={handleWarpClick}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#F5F4F0] underline decoration-white/25 underline-offset-8 transition-colors hover:decoration-white"
            >
              <span>Read the Full Story in Universe</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
