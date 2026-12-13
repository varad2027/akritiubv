"use client";

import { useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, Radio } from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { ConceptArtworkPlate } from "@/components/gallery/ConceptArtworkPlate";
import { Reveal, useSafeReducedMotion } from "@/components/motion/CosmicReveal";
import { GALLERY_CONFIG } from "@/data/gallery";
import { WORKSHOPS_CONFIG } from "@/data/workshops";
import { COSMIC_EASE } from "@/lib/motion";

/**
 * Experiences Chapter (`#home-experiences`) — Chambers of Creation.
 * Features scroll-linked opposing lateral reveal across the Workshops Research
 * Chamber plate and Deep-Space Visual Archive plate with interactive lens depth.
 */
export function EditorialExperiences() {
  const shouldReduceMotion = useSafeReducedMotion();
  const { emitCosmicPulse, recordSecretDiscovery } = useUniverse();
  const { navigateWithWarp } = usePageTransition();
  const [chamberTuned, setChamberTuned] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });

  const leftSlideX = useTransform(scrollYProgress, [0, 1], [-22, 0]);
  const rightSlideX = useTransform(scrollYProgress, [0, 1], [22, 0]);
  const bandOpacity = useTransform(scrollYProgress, [0, 0.45, 1], [0.35, 0.85, 1]);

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
    const ox = (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth);
    const oy = (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight);
    emitCosmicPulse({
      originX: ox,
      originY: oy,
      accentColor: accent,
      kind: "pulse",
    });
    navigateWithWarp(href, {
      originX: ox,
      originY: oy,
      accentColor: accent,
      secondaryColor: "#7C3AED",
    });
  };

  return (
    <section
      ref={sectionRef}
      id="home-experiences"
      aria-labelledby="editorial-experiences-heading"
      className="section-anchor relative z-10 overflow-x-clip border-t border-white/[0.08] bg-gradient-to-b from-[#070A14]/72 via-[#05070E]/68 to-[#070A14]/76 px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#C4B5FD]">
                <span>02 / 05</span>
                <span className="h-px w-6 bg-[#C4B5FD]/45" aria-hidden="true" />
                <span>Experiences</span>
              </div>
              <h2
                id="editorial-experiences-heading"
                className="font-display text-3xl font-bold tracking-[-0.025em] text-[#F5F6FA] sm:text-4xl lg:text-[2.75rem]"
              >
                Chambers of Research & Visual Archive
              </h2>
              <p className="text-sm leading-relaxed text-[#A1B0C8] sm:text-base">
                {WORKSHOPS_CONFIG.subheading} Hands-on masterclasses and curated festival archives for AKRITI 4.0 at ICT MARJ.
              </p>
            </div>

            <Link
              href="/experiences"
              onClick={(e) => handleWarpClick("/experiences", "#22D3EE", e)}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2.5 self-start rounded-full border border-white/15 bg-[#0A0E1C]/85 px-5 py-2.5 text-sm font-medium text-[#E2E8F0] backdrop-blur-md transition-colors hover:border-[#22D3EE]/50 hover:text-white lg:self-auto"
            >
              <span>Enter Experiences</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Left Chamber: Workshops Visual Plate */}
          <motion.article
            style={
              shouldReduceMotion
                ? undefined
                : { x: leftSlideX, opacity: bandOpacity }
            }
            transition={{ duration: 0.45, ease: COSMIC_EASE }}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0A0E1A]/85 backdrop-blur-md transition-colors duration-300 hover:border-[#22D3EE]/40"
          >
            <div className="relative h-52 w-full overflow-hidden border-b border-white/[0.08] sm:h-60">
              <ConceptArtworkPlate
                variant="spectrograph"
                className="transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
              />
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                  chamberTuned
                    ? "bg-gradient-to-t from-[#0A0E1A]/90 via-[#22D3EE]/12 to-transparent opacity-100"
                    : "bg-gradient-to-t from-[#0A0E1A]/85 via-transparent to-transparent"
                }`}
              />
              <span className="absolute left-5 top-4 rounded-full border border-[#22D3EE]/30 bg-[#05070E]/82 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#22D3EE] backdrop-blur-md">
                Workshops // Knowledge Portals
              </span>
              <button
                type="button"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setChamberTuned((prev) => !prev);
                  emitCosmicPulse({
                    originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
                    originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
                    accentColor: "#22D3EE",
                    kind: "pulse",
                  });
                  recordSecretDiscovery(
                    "experiences-wavefront-sample",
                    "Harmonic Wavefront Sampled",
                    "Chamber harmonic wavefront telemetry captured smoothly.",
                    "#22D3EE",
                    { silent: true },
                  );
                }}
                aria-pressed={chamberTuned}
                aria-label="Sample Research Chamber wavefront harmonic"
                className={`focus-ring-nebula absolute right-4 top-3.5 inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] backdrop-blur-md transition-colors cursor-pointer ${
                  chamberTuned
                    ? "border-[#22D3EE]/70 bg-[#22D3EE]/20 text-white"
                    : "border-white/15 bg-[#05070E]/80 text-[#94A3B8] hover:border-[#22D3EE]/45 hover:text-white"
                }`}
              >
                <Radio className="h-3 w-3 text-[#22D3EE]" aria-hidden="true" />
                <span>{chamberTuned ? "Tuned" : "Sample"}</span>
              </button>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#F5F6FA] transition-colors group-hover:text-white">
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
                  className="focus-ring-nebula inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[#22D3EE] transition-colors hover:text-white"
                >
                  <span>Inspect Research Chamber</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.article>

          {/* Right Chamber: Gallery Visual Archive Plate */}
          <motion.article
            style={
              shouldReduceMotion
                ? undefined
                : { x: rightSlideX, opacity: bandOpacity }
            }
            transition={{ duration: 0.45, ease: COSMIC_EASE }}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0A0E1A]/85 backdrop-blur-md transition-colors duration-300 hover:border-[#A855F7]/40"
          >
            <div className="relative h-52 w-full overflow-hidden border-b border-white/[0.08] sm:h-60">
              <ConceptArtworkPlate
                variant="interferometer"
                className="transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0E1A]/85 via-transparent to-transparent"
              />
              <span className="absolute left-5 top-4 rounded-full border border-[#A855F7]/30 bg-[#05070E]/82 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[#DDD6FE] backdrop-blur-md">
                Gallery // Visual Archive
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#F5F6FA] transition-colors group-hover:text-white">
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
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
