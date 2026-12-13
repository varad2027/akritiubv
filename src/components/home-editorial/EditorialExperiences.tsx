"use client";

import { useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, Radio } from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { ConceptArtworkPlate } from "@/components/gallery/ConceptArtworkPlate";
import { Reveal, useSafeReducedMotion } from "@/components/motion/CosmicReveal";
import { GALLERY_CONFIG, hasVerifiedGalleryItems } from "@/data/gallery";
import { hasConfirmedWorkshops, WORKSHOPS_CONFIG } from "@/data/workshops";
import { COSMIC_EASE } from "@/lib/motion";

/**
 * Experiences Chapter (`#home-experiences`) — Chambers of Creation.
 * Open cosmic research laboratory & optical observatory composition without heavy
 * boxed card frames: spectrometer and interferometer viewports dissolve smoothly
 * into deep space beneath calibration hairlines.
 */
export function EditorialExperiences() {
  const shouldReduceMotion = useSafeReducedMotion();
  const { emitCosmicPulse, recordSecretDiscovery } = useUniverse();
  const { navigateWithWarp } = usePageTransition();
  const [chamberTuned, setChamberTuned] = useState(false);

  const hasWorkshops = hasConfirmedWorkshops(WORKSHOPS_CONFIG);
  const featuredWorkshop = WORKSHOPS_CONFIG.items[0] ?? null;
  const hasGallery = hasVerifiedGalleryItems(GALLERY_CONFIG);
  const featuredGalleryItem = GALLERY_CONFIG.items[0] ?? null;

  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });

  const leftSlideX = useTransform(scrollYProgress, [0, 1], [-18, 0]);
  const rightSlideX = useTransform(scrollYProgress, [0, 1], [18, 0]);
  const bandOpacity = useTransform(scrollYProgress, [0, 0.45, 1], [0.4, 0.88, 1]);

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
      className="section-anchor relative z-10 overflow-x-clip border-t border-white/[0.06] bg-gradient-to-b from-[#070A14]/56 via-[#050812]/48 to-[#070A14]/54 px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-22"
    >
      {/* Subtle Astronomical Calibration Horizon Behind Laboratory */}
      <svg
        viewBox="0 0 1200 180"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-24 -z-10 h-44 w-full opacity-40"
      >
        <line x1="0" y1="90" x2="1200" y2="90" stroke="rgba(34,211,238,0.18)" strokeDasharray="3 8" strokeWidth="1" />
        <path
          d="M 0 120 Q 340 40 600 90 T 1200 60"
          fill="none"
          stroke="rgba(168,85,247,0.2)"
          strokeWidth="1.2"
        />
      </svg>

      <div className="mx-auto max-w-7xl">
        <Reveal>
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#C4B5FD]">
                <span>02 / 05</span>
                <span className="h-px w-6 bg-[#C4B5FD]/45" aria-hidden="true" />
                <span>The Cosmic Laboratory</span>
              </div>
              <h2
                id="editorial-experiences-heading"
                className="font-display text-3xl font-bold tracking-[-0.025em] text-[#F5F6FA] sm:text-4xl lg:text-[2.75rem]"
              >
                Orbital Laboratories & Visual Observatory
              </h2>
              <p className="text-sm leading-relaxed text-[#A1B0C8] sm:text-base">
                {WORKSHOPS_CONFIG.subheading} Experimental instrumentation, hands-on masterclasses, and deep-space visual archives stationed inside our orbital laboratories for AKRITI 4.0 at ICT MARJ.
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

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Open Laboratory Bay 01 (7 cols): Workshops Spectroscopy Bench */}
          <motion.article
            style={
              shouldReduceMotion
                ? undefined
                : { x: leftSlideX, opacity: bandOpacity }
            }
            transition={{ duration: 0.45, ease: COSMIC_EASE }}
            className="group relative flex flex-col lg:col-span-7"
          >
            {/* Architectural Hairline Calibration Header */}
            <div className="mb-4 flex items-center justify-between border-b border-[#22D3EE]/25 pb-3">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-[#22D3EE]" aria-hidden="true" />
                <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#22D3EE]">
                  Bay 01 // Spectroscopy & Workshops
                </span>
              </div>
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
                className={`focus-ring-nebula inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                  chamberTuned
                    ? "border-[#22D3EE]/75 bg-[#22D3EE]/18 text-white"
                    : "border-white/15 bg-transparent text-[#94A3B8] hover:border-[#22D3EE]/50 hover:text-white"
                }`}
              >
                <Radio className="h-3 w-3 text-[#22D3EE]" aria-hidden="true" />
                <span>{chamberTuned ? "Tuned" : "Sample"}</span>
              </button>
            </div>

            {/* Feathered Borderless Observatory Aperture (Dissolves Into Background Space) */}
            <div className="relative h-60 w-full overflow-hidden sm:h-72 [mask-image:radial-gradient(ellipse_92%_88%_at_50%_50%,black_58%,transparent_100%)]">
              <ConceptArtworkPlate
                variant="spectrograph"
                className="transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
              />
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                  chamberTuned
                    ? "bg-gradient-to-t from-[#050812]/90 via-[#22D3EE]/15 to-transparent"
                    : "bg-gradient-to-t from-[#050812]/80 via-transparent to-transparent"
                }`}
              />
              {/* Optical Oscilloscope Trace & Coordinate Scale */}
              <svg
                viewBox="0 0 440 160"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-80"
              >
                <line x1="24" y1="80" x2="416" y2="80" stroke="rgba(148,163,184,0.22)" strokeDasharray="2 6" />
                <path
                  d="M 10 80 Q 65 32 120 80 T 230 80 T 340 80 T 430 80"
                  fill="none"
                  stroke="#22D3EE"
                  strokeWidth={chamberTuned ? "2.1" : "1.3"}
                  strokeOpacity={chamberTuned ? "0.85" : "0.48"}
                  strokeDasharray="12 6"
                  className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
                />
                <circle
                  cx="220"
                  cy="80"
                  r="24"
                  fill="none"
                  stroke="#22D3EE"
                  strokeOpacity="0.45"
                  className={!shouldReduceMotion ? "animate-radar-pulse" : undefined}
                  style={{ transformOrigin: "220px 80px" }}
                />
              </svg>
            </div>

            {/* Borderless Open Lab Content Column */}
            <div className="mt-4 flex flex-1 flex-col justify-between space-y-5">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#F5F6FA] transition-colors group-hover:text-white sm:text-[1.65rem]">
                  {hasWorkshops && featuredWorkshop
                    ? featuredWorkshop.title
                    : WORKSHOPS_CONFIG.pendingTitle}
                </h3>
                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#A1B0C8] sm:text-base">
                  {hasWorkshops
                    ? featuredWorkshop?.description ||
                      `${WORKSHOPS_CONFIG.items.length} confirmed technical workshops and hands-on sessions open inside the Research Chamber.`
                    : WORKSHOPS_CONFIG.pendingMessage}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7E8FA6]">
                  {hasWorkshops
                    ? [
                        `${WORKSHOPS_CONFIG.items.length} ${WORKSHOPS_CONFIG.items.length === 1 ? "Workshop" : "Workshops"} Confirmed`,
                        featuredWorkshop?.date,
                        featuredWorkshop?.venue,
                      ]
                        .filter(Boolean)
                        .join(" · ")
                    : "Schedule TBA"}
                </span>
                <Link
                  href="/experiences#workshops"
                  onClick={(e) =>
                    handleWarpClick("/experiences#workshops", "#22D3EE", e)
                  }
                  className="focus-ring-nebula inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[#22D3EE] transition-colors hover:text-white"
                >
                  <span>
                    {hasWorkshops ? "View Workshops" : "Inspect Research Chamber"}
                  </span>
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.article>

          {/* Open Observatory Bay 02 (5 cols): Visual Archive Interferometer Sky Survey */}
          <motion.article
            style={
              shouldReduceMotion
                ? undefined
                : { x: rightSlideX, opacity: bandOpacity }
            }
            transition={{ duration: 0.45, ease: COSMIC_EASE }}
            className="group relative flex flex-col lg:col-span-5"
          >
            {/* Architectural Hairline Calibration Header */}
            <div className="mb-4 flex items-center justify-between border-b border-[#A855F7]/25 pb-3">
              <div className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-[#A855F7]" aria-hidden="true" />
                <span className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-[#DDD6FE]">
                  Bay 02 // Optical Archive
                </span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#7E8FA6]">
                SKY SURVEY
              </span>
            </div>

            {/* Feathered Interferometer Optical Viewport */}
            <div className="relative h-60 w-full overflow-hidden sm:h-72 [mask-image:radial-gradient(ellipse_90%_88%_at_50%_50%,black_56%,transparent_100%)]">
              {hasGallery && featuredGalleryItem ? (
                <Image
                  src={featuredGalleryItem.src}
                  alt={featuredGalleryItem.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
                />
              ) : (
                <ConceptArtworkPlate
                  variant="interferometer"
                  className="transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050812]/80 via-transparent to-transparent"
              />
              {!shouldReduceMotion && (
                <div
                  aria-hidden="true"
                  className="animate-scanner-sweep pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-transparent via-[#A855F7]/25 to-transparent"
                />
              )}
              <svg viewBox="0 0 320 220" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
                <line x1="160" y1="24" x2="160" y2="196" stroke="rgba(168,85,247,0.22)" strokeWidth="0.9" />
                <line x1="36" y1="110" x2="284" y2="110" stroke="rgba(168,85,247,0.22)" strokeWidth="0.9" />
                <circle
                  cx="160"
                  cy="110"
                  r="64"
                  fill="none"
                  stroke="rgba(168,85,247,0.34)"
                  strokeDasharray="6 8"
                  className={!shouldReduceMotion ? "animate-orbit-slow" : undefined}
                  style={{ transformOrigin: "160px 110px" }}
                />
              </svg>
            </div>

            {/* Borderless Open Observatory Content Column */}
            <div className="mt-4 flex flex-1 flex-col justify-between space-y-5">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#F5F6FA] transition-colors group-hover:text-white sm:text-[1.65rem]">
                  {hasGallery
                    ? featuredGalleryItem?.caption ?? GALLERY_CONFIG.heading
                    : GALLERY_CONFIG.pendingTitle}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#A1B0C8] sm:text-base">
                  {hasGallery
                    ? `${GALLERY_CONFIG.subheading} Exploring ${GALLERY_CONFIG.items.length} verified festival frames in the Visual Archive.`
                    : GALLERY_CONFIG.pendingMessage}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#7E8FA6]">
                  {hasGallery
                    ? `${GALLERY_CONFIG.items.length} Verified Frames`
                    : "Photography Pending"}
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
