"use client";

import Link from "next/link";
import { ChevronRight, Compass, Sparkles } from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { OPEN_UNIVERSE_HUB_EVENT } from "@/lib/navigation";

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
 * Compact multi-page sector header providing semantic `<h1>` continuity,
 * accessible breadcrumb orientation, intra-page sector jump chips, and
 * direct access to the Explore Universe interactive hub.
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
  const { triggerSectionCue } = usePageTransition();

  const handleJump = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", `#${sectionId}`);
    triggerSectionCue(sectionId);
  };

  return (
    <section
      aria-labelledby="destination-title"
      className="relative z-10 border-b border-[var(--border-subtle)] bg-[#05070E]/68 pb-10 pt-8 backdrop-blur-sm sm:pb-12 sm:pt-11"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-44 -z-10 opacity-75"
        style={{
          background: `radial-gradient(ellipse 68% 90% at 22% 0%, ${accentColor}1E 0%, transparent 72%)`,
        }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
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

        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--accent-blue)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{sectorCode}</span>
            </div>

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
