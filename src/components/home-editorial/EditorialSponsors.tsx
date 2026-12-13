"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { Reveal, useSafeReducedMotion } from "@/components/motion/CosmicReveal";
import { hasConfirmedSponsors, SPONSORS_CONFIG } from "@/data/sponsors";
import { COSMIC_EASE } from "@/lib/motion";

const ALLIANCE_TRACKS = [
  {
    code: "TIER 01",
    trackId: "orbit-1" as const,
    orbitColor: "#38BDF8",
    title: "Title & Principal Alliances",
    status: "Awaiting Confirmation",
  },
  {
    code: "TIER 02",
    trackId: "orbit-2" as const,
    orbitColor: "#A855F7",
    title: "Technical & Knowledge Partners",
    status: "Awaiting Confirmation",
  },
  {
    code: "TIER 03",
    trackId: "orbit-3" as const,
    orbitColor: "#F97316",
    title: "Ecosystem & Campus Collaborators",
    status: "Awaiting Confirmation",
  },
] as const;

/**
 * Sponsors Chapter (`#home-sponsors`) — Alliances in Formation.
 * Displays confirmed partners automatically when populated in `SPONSORS_CONFIG.items`,
 * or preserves honest pending disclosures otherwise.
 */
export function EditorialSponsors() {
  const shouldReduceMotion = useSafeReducedMotion();
  const { navigateWithWarp } = usePageTransition();
  const [hoveredTier, setHoveredTier] = useState<string | null>(null);
  const hasSponsors = hasConfirmedSponsors(SPONSORS_CONFIG);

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
      className="section-anchor relative z-10 border-t border-white/[0.06] bg-gradient-to-b from-[#070913]/54 via-[#060914]/50 to-[#060811]/56 px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#38BDF8]">
                <span>04 / 05</span>
                <span className="h-px w-6 bg-[#38BDF8]/40" aria-hidden="true" />
                <span>The Cosmic Alliance</span>
              </div>
              <h2
                id="editorial-sponsors-heading"
                className="font-display text-3xl font-bold tracking-[-0.025em] text-[#F5F6FA] sm:text-4xl"
              >
                {SPONSORS_CONFIG.heading}
                {!hasSponsors && (
                  <>
                    :{" "}
                    <span className="font-medium text-[#B4C0D3]">
                      {SPONSORS_CONFIG.pendingTitle}
                    </span>
                  </>
                )}
              </h2>
              <p className="text-sm leading-relaxed text-[#A1B0C8] sm:text-base">
                {hasSponsors
                  ? `${SPONSORS_CONFIG.subheading} Supporting AKRITI 4.0 across ${SPONSORS_CONFIG.items.length} confirmed alliances.`
                  : `${SPONSORS_CONFIG.subheading} ${SPONSORS_CONFIG.pendingMessage}`}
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
                className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-[#E2E8F0] transition-colors hover:border-[#38BDF8]/45 hover:text-white"
              >
                <span>Inspect Alliance Tracks</span>
              </Link>
            </div>
          </Reveal>

          <div className="lg:col-span-6 space-y-6">
            {/* Open Orbital Alliance Concentric Telemetry Array */}
            <div className="relative flex items-center justify-between gap-4 border-b border-white/[0.1] pb-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#38BDF8]">
                  Orbital Alliance Array
                </p>
                <p className="mt-1 text-sm text-[#A1B0C8]">
                  {hoveredTier ? `Synchronizing ${hoveredTier} Orbital Track` : "Color-Keyed Partnership Orbits"}
                </p>
              </div>
              <svg viewBox="0 0 128 72" aria-hidden="true" className="h-18 w-32 shrink-0">
                <g
                  className={!shouldReduceMotion ? "animate-orbit-slow" : undefined}
                  style={{ transformOrigin: "64px 36px" }}
                >
                  <circle
                    cx="64"
                    cy="36"
                    r="31"
                    fill="none"
                    stroke={hoveredTier === "TIER 01" ? "#38BDF8" : "rgba(56,189,248,0.42)"}
                    strokeDasharray="5 4"
                    strokeWidth={hoveredTier === "TIER 01" ? "1.8" : "1.1"}
                  />
                  <circle cx="95" cy="36" r="3.2" fill="#38BDF8" />
                </g>
                <g
                  className={!shouldReduceMotion ? "animate-orbit-reverse" : undefined}
                  style={{ transformOrigin: "64px 36px" }}
                >
                  <circle
                    cx="64"
                    cy="36"
                    r="21"
                    fill="none"
                    stroke={hoveredTier === "TIER 02" ? "#A855F7" : "rgba(168,85,247,0.46)"}
                    strokeWidth={hoveredTier === "TIER 02" ? "1.8" : "1.2"}
                  />
                  <circle cx="43" cy="36" r="2.8" fill="#A855F7" />
                </g>
                <circle
                  cx="64"
                  cy="36"
                  r="8"
                  fill={hoveredTier === "TIER 03" ? "#F97316" : "#FDBA74"}
                  className={!shouldReduceMotion ? "animate-star-breathe" : undefined}
                  style={{ transformOrigin: "64px 36px" }}
                />
              </svg>
            </div>

            <div className="divide-y divide-white/[0.08]">
              {hasSponsors
                ? SPONSORS_CONFIG.items.slice(0, 4).map((sponsor, idx) => {
                    const orbitColor =
                      ALLIANCE_TRACKS[idx % ALLIANCE_TRACKS.length].orbitColor;
                    const tierCode = `ALLY ${String(idx + 1).padStart(2, "0")}`;
                    return (
                      <motion.div
                        key={sponsor.id}
                        initial={
                          shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 18 }
                        }
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{
                          duration: 0.45,
                          delay: shouldReduceMotion ? 0 : idx * 0.08,
                          ease: COSMIC_EASE,
                        }}
                        onMouseEnter={() => setHoveredTier(tierCode)}
                        onMouseLeave={() => setHoveredTier(null)}
                        className="group flex flex-col justify-between gap-2 px-3 py-5 transition-colors hover:bg-white/[0.03] sm:flex-row sm:items-center sm:px-4"
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-300 group-hover:scale-125"
                            style={{ backgroundColor: orbitColor }}
                          />
                          <div>
                            <span
                              className="font-mono text-[10px] tracking-[0.18em] transition-colors"
                              style={{ color: orbitColor }}
                            >
                              {sponsor.tier ?? tierCode}
                            </span>
                            <h3 className="mt-0.5 font-display text-base font-semibold text-[#F5F6FA]">
                              {sponsor.name}
                            </h3>
                          </div>
                        </div>
                        <span className="self-start rounded-full border border-white/[0.1] bg-white/[0.03] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#CBD5E1] sm:self-center">
                          Confirmed Partner
                        </span>
                      </motion.div>
                    );
                  })
                : ALLIANCE_TRACKS.map((track, idx) => (
                <motion.div
                  key={track.code}
                  initial={
                    shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: 18 }
                  }
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.45,
                    delay: shouldReduceMotion ? 0 : idx * 0.08,
                    ease: COSMIC_EASE,
                  }}
                  onMouseEnter={() => setHoveredTier(track.code)}
                  onMouseLeave={() => setHoveredTier(null)}
                  className="group flex flex-col justify-between gap-2 px-3 py-5 transition-colors hover:bg-white/[0.03] sm:flex-row sm:items-center sm:px-4"
                >
                  <div className="flex items-center gap-3.5">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-300 group-hover:scale-125"
                      style={{
                        backgroundColor: track.orbitColor,
                        boxShadow:
                          hoveredTier === track.code
                            ? `0 0 12px ${track.orbitColor}`
                            : "none",
                      }}
                    />
                    <div>
                      <span
                        className="font-mono text-[10px] tracking-[0.18em] transition-colors"
                        style={{
                          color:
                            hoveredTier === track.code ? track.orbitColor : "#7E8FA6",
                        }}
                      >
                        {track.code} {"·"} ORBIT {idx + 1}
                      </span>
                      <h3 className="mt-0.5 font-display text-base font-semibold text-[#F5F6FA]">
                        {track.title}
                      </h3>
                    </div>
                  </div>
                  <span className="self-start rounded-full border border-white/[0.1] bg-white/[0.03] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#94A3B8] sm:self-center">
                    {track.status}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
