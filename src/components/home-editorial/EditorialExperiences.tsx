"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { Reveal, SectionReveal } from "@/components/motion/CosmicReveal";
import { GALLERY_CONFIG } from "@/data/gallery";
import { WORKSHOPS_CONFIG } from "@/data/workshops";

/**
 * Editorial Experiences Section (`#home-experiences`).
 * Presents confirmed Workshops and Visual Archive pillars cleanly using
 * verified pending status without speculative schedules or placeholders.
 */
export function EditorialExperiences() {
  const { navigateWithWarp } = usePageTransition();

  const handleWarpClick = (
    href: string,
    accent: string,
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
      secondaryColor: "#7C3AED",
    });
  };

  return (
    <section
      id="home-experiences"
      aria-labelledby="editorial-experiences-heading"
      className="section-anchor relative z-10 border-t border-white/[0.08] bg-[#06070B] px-5 py-20 sm:px-8 sm:py-28 lg:px-12"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <div className="space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#C4B5FD]">
              02 — Experiences
            </p>
            <h2
              id="editorial-experiences-heading"
              className="font-display text-3xl font-bold tracking-tight text-[#F5F4F0] sm:text-4xl"
            >
              Workshops & Visual Archive
            </h2>
            <p className="text-sm leading-relaxed text-[#9CA3B8] sm:text-base">
              {WORKSHOPS_CONFIG.subheading} Official hands-on sessions and curated festival photography are released alongside the festival schedule.
            </p>
            <div className="pt-2">
              <Link
                href="/experiences"
                onClick={(e) => handleWarpClick("/experiences", "#22D3EE", e)}
                className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-[#E2E4EB] transition-colors hover:border-white/35 hover:text-white"
              >
                <span>Open Experiences</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Reveal>

        <SectionReveal className="lg:col-span-7">
          <div className="divide-y divide-white/[0.09] border-t border-b border-white/[0.09]">
            <article className="py-8">
              <div className="flex items-center justify-between gap-4 mb-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7D859C]">
                  Workshops
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9CA3B8]">
                  Pending Release
                </span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[#F5F4F0] sm:text-2xl">
                {WORKSHOPS_CONFIG.pendingTitle}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A8B0C2] sm:text-base">
                {WORKSHOPS_CONFIG.pendingMessage}
              </p>
              <Link
                href="/experiences#workshops"
                onClick={(e) =>
                  handleWarpClick("/experiences#workshops", "#22D3EE", e)
                }
                className="focus-ring-nebula mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[#38BDF8] transition-colors hover:text-white"
              >
                <span>View Workshops Section</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>

            <article className="py-8">
              <div className="flex items-center justify-between gap-4 mb-2">
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7D859C]">
                  Gallery
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9CA3B8]">
                  In Preparation
                </span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[#F5F4F0] sm:text-2xl">
                {GALLERY_CONFIG.pendingTitle}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A8B0C2] sm:text-base">
                {GALLERY_CONFIG.pendingMessage}
              </p>
              <Link
                href="/experiences#gallery"
                onClick={(e) =>
                  handleWarpClick("/experiences#gallery", "#C4B5FD", e)
                }
                className="focus-ring-nebula mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[#C4B5FD] transition-colors hover:text-white"
              >
                <span>Inspect Visual Archive</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
