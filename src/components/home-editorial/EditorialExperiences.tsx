"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { ConceptArtworkPlate } from "@/components/gallery/ConceptArtworkPlate";
import { Reveal, SectionReveal } from "@/components/motion/CosmicReveal";
import { GALLERY_CONFIG } from "@/data/gallery";
import { WORKSHOPS_CONFIG } from "@/data/workshops";

/**
 * Editorial Experiences Section (`#home-experiences`).
 * Couples custom architectural vector plates (`ConceptArtworkPlate`) with
 * curated Workshops and Visual Archive disclosures so the section feels complete
 * while remaining strictly honest about pending schedule details.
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
      className="section-anchor relative z-10 border-t border-white/[0.08] bg-gradient-to-b from-[#080B14] to-[#060911] px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#C4B5FD]">
                <span>02 / 05</span>
                <span className="h-px w-6 bg-[#C4B5FD]/40" aria-hidden="true" />
                <span>Experiences</span>
              </div>
              <h2
                id="editorial-experiences-heading"
                className="font-display text-3xl font-bold tracking-[-0.025em] text-[#F5F6FA] sm:text-4xl lg:text-[2.75rem]"
              >
                Workshops & Visual Archive
              </h2>
              <p className="text-sm leading-relaxed text-[#A1B0C8] sm:text-base">
                {WORKSHOPS_CONFIG.subheading} Hands-on masterclasses and verified festival documentation for AKRITI 4.0 at ICT MARJ.
              </p>
            </div>

            <Link
              href="/experiences"
              onClick={(e) => handleWarpClick("/experiences", "#22D3EE", e)}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2.5 self-start rounded-full border border-white/15 bg-[#0A0E1C] px-5 py-2.5 text-sm font-medium text-[#E2E8F0] transition-colors hover:border-white/35 hover:text-white lg:self-auto"
            >
              <span>Open Experiences</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <SectionReveal>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
            {/* Workshops Visual Plate Card */}
            <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0A0E19]/90 transition-colors hover:border-white/25">
              <div className="relative h-48 w-full overflow-hidden border-b border-white/[0.08] sm:h-56">
                <ConceptArtworkPlate
                  variant="spectrograph"
                  className="transition-transform duration-700 ease-out group-hover:scale-[1.02] motion-reduce:transform-none"
                />
                <span className="absolute left-5 top-4 rounded-full border border-white/15 bg-[#05070E]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#38BDF8] backdrop-blur-md">
                  Workshops // Knowledge Portals
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#F5F6FA]">
                    {WORKSHOPS_CONFIG.pendingTitle}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#A1B0C8] sm:text-base">
                    {WORKSHOPS_CONFIG.pendingMessage}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7E8FA6]">
                    Schedule TBA
                  </span>
                  <Link
                    href="/experiences#workshops"
                    onClick={(e) =>
                      handleWarpClick("/experiences#workshops", "#22D3EE", e)
                    }
                    className="focus-ring-nebula inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[#38BDF8] transition-colors hover:text-white"
                  >
                    <span>Inspect Research Chamber</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>

            {/* Gallery Visual Plate Card */}
            <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0A0E19]/90 transition-colors hover:border-white/25">
              <div className="relative h-48 w-full overflow-hidden border-b border-white/[0.08] sm:h-56">
                <ConceptArtworkPlate
                  variant="interferometer"
                  className="transition-transform duration-700 ease-out group-hover:scale-[1.02] motion-reduce:transform-none"
                />
                <span className="absolute left-5 top-4 rounded-full border border-white/15 bg-[#05070E]/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#DDD6FE] backdrop-blur-md">
                  Visual Archive // Concept Plate
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                <div>
                  <h3 className="font-display text-2xl font-semibold text-[#F5F6FA]">
                    {GALLERY_CONFIG.pendingTitle}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#A1B0C8] sm:text-base">
                    {GALLERY_CONFIG.pendingMessage}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7E8FA6]">
                    Photography Pending
                  </span>
                  <Link
                    href="/experiences#gallery"
                    onClick={(e) =>
                      handleWarpClick("/experiences#gallery", "#C4B5FD", e)
                    }
                    className="focus-ring-nebula inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[#DDD6FE] transition-colors hover:text-white"
                  >
                    <span>Explore Visual Archive</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
