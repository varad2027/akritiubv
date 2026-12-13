"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useSafeReducedMotion } from "@/components/motion/CosmicReveal";
import { ChevronRight, Compass, Search, Sparkles } from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import {
  OPEN_COMMAND_PALETTE_EVENT,
  OPEN_UNIVERSE_HUB_EVENT,
} from "@/lib/navigation";

export interface SectorJumpItem {
  id: string;
  label: string;
}

interface DestinationHeaderProps {
  sectorCode: string;
  titlePrefix: string;
  titleAccent: string;
  subtitle: string;
  currentLabel: string;
  accentColor: string;
  subSectors?: readonly SectorJumpItem[];
}

/**
 * Dynamic multi-page destination crest with scroll-linked atmospheric depth,
 * semantic `<h1>` heading, breadcrumb orientation, intra-page jump controls,
 * quick Command (`Ctrl+K`) / Explore Universe triggers, and interactive
 * Harmonic Echo / Trajectory Cipher micro-discoveries (accessible on touch & desktop).
 */
export function DestinationHeader({
  sectorCode,
  titlePrefix,
  titleAccent,
  subtitle,
  currentLabel,
  accentColor,
  subSectors = [],
}: DestinationHeaderProps) {
  const headerRef = useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useSafeReducedMotion();
  const { triggerSectionCue } = usePageTransition();
  const { emitCosmicPulse, recordSecretDiscovery, reportInteraction } =
    useUniverse();
  const [echoActive, setEchoActive] = useState(false);

  const { scrollYProgress } = useScroll({
    target: headerRef,
    offset: ["start start", "end start"],
  });

  const auraY = useTransform(scrollYProgress, [0, 1], ["0px", "26px"]);
  const auraOpacity = useTransform(scrollYProgress, [0, 1], [0.85, 0.35]);

  const handleJump = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const reduced =
      Boolean(shouldReduceMotion) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", `#${sectionId}`);
    triggerSectionCue(sectionId);
  };

  const handleCoordinateCipher = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    reportInteraction(1600);
    emitCosmicPulse({
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#22D3EE",
      kind: "constellation-shift",
    });
    recordSecretDiscovery(
      "hidden-trajectory-cipher",
      "Nebula Trajectory Cipher",
      `Verified orbital sector frequency at ${sectorCode}.`,
      "#22D3EE",
    );
  };

  const handleHarmonicEcho = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setEchoActive(true);
    reportInteraction(1800);
    emitCosmicPulse({
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor,
      kind: "constellation-shift",
    });
    recordSecretDiscovery(
      "laser-constellation-echo",
      "Starfield Harmonic Echo",
      `Aligned constellation echo node on ${currentLabel}.`,
      accentColor,
    );
  };

  return (
    <section
      ref={headerRef}
      aria-labelledby="destination-title"
      className="relative z-10 overflow-hidden border-b border-[var(--border-subtle)] bg-[#05070E]/68 pb-10 pt-8 backdrop-blur-sm sm:pb-12 sm:pt-11"
    >
      <motion.div
        aria-hidden="true"
        style={
          shouldReduceMotion
            ? {
                background: `radial-gradient(ellipse 68% 90% at 22% 0%, ${accentColor}20 0%, transparent 72%)`,
              }
            : {
                y: auraY,
                opacity: auraOpacity,
                background: `radial-gradient(ellipse 68% 90% at 22% 0%, ${accentColor}22 0%, transparent 72%)`,
              }
        }
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-52 will-change-transform"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 font-mono text-xs text-[var(--text-secondary)]"
          >
            <Link
              href="/"
              className="focus-ring-nebula inline-flex min-h-11 items-center rounded px-2 py-1 transition-colors hover:text-white"
            >
              Home
            </Link>
            <ChevronRight
              className="h-3.5 w-3.5 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <span aria-current="page" className="px-1 text-[var(--text-primary)]">
              {currentLabel}
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleHarmonicEcho}
              aria-pressed={echoActive}
              aria-label={`Echo ${currentLabel} telemetry constellation`}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[#070B18]/80 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-blue)]/60 hover:text-white"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full transition-transform duration-300"
                style={{
                  backgroundColor: echoActive ? "#E879F9" : accentColor,
                  boxShadow: `0 0 10px ${echoActive ? "#E879F9" : accentColor}`,
                }}
              />
              <span className="hidden sm:inline">
                {echoActive ? "Harmonic Synced" : "Harmonic Echo"}
              </span>
              <span className="sm:hidden">Echo</span>
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(OPEN_COMMAND_PALETTE_EVENT))}
              aria-label="Open command search (Ctrl+K)"
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[#0A0F1F]/80 px-3.5 py-2 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-blue)]/60 hover:text-white"
            >
              <Search className="h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />
              <span className="hidden sm:inline">Quick Search</span>
              <kbd className="hidden rounded border border-white/15 bg-white/[0.04] px-1.5 py-0.5 text-[9px] text-[var(--text-muted)] md:inline-block">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(OPEN_UNIVERSE_HUB_EVENT))}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border-nebula)]/55 bg-[#0A0F1F]/80 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-primary)] transition-all hover:border-[var(--accent-blue)]/70 hover:bg-[var(--accent-purple)]/18"
            >
              <Compass
                className="h-3.5 w-3.5 text-[var(--accent-blue)]"
                aria-hidden="true"
              />
              <span>Explore Universe</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <button
              type="button"
              onClick={handleCoordinateCipher}
              aria-label={`Verify orbital telemetry coordinates: ${sectorCode}`}
              className="focus-ring-nebula -ml-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 py-1 font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--accent-blue)] transition-colors hover:bg-white/[0.04] hover:text-white"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{sectorCode}</span>
            </button>

            <h1
              id="destination-title"
              className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
            >
              {titlePrefix}{" "}
              <span className="text-gradient-nebula">{titleAccent}</span>
            </h1>

            <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {subtitle}
            </p>
          </div>

          {subSectors.length > 0 && (
            <div
              role="group"
              aria-label="In this destination"
              className="flex flex-wrap items-center gap-2"
            >
              {subSectors.map((sector) => (
                <button
                  key={sector.id}
                  type="button"
                  onClick={() => handleJump(sector.id)}
                  className="focus-ring-nebula inline-flex min-h-11 items-center rounded-lg border border-[var(--border-subtle)] bg-[#0A0F1F]/82 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-blue)]/55 hover:text-white"
                >
                  {sector.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
