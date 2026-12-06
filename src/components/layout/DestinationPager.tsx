"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Orbit } from "lucide-react";
import {
  COSMIC_DESTINATIONS,
  OPEN_UNIVERSE_HUB_EVENT,
  type DestinationId,
} from "@/lib/navigation";

interface DestinationPagerProps {
  currentId: DestinationId;
}

/**
 * Contextual destination connector bar connecting adjacent AKRITI cosmos sectors
 * (`Home <-> Events <-> Experiences <-> Universe <-> Contact`) plus direct Hub entry.
 */
export function DestinationPager({ currentId }: DestinationPagerProps) {
  const idx = COSMIC_DESTINATIONS.findIndex((d) => d.id === currentId);
  const currentIdx = idx >= 0 ? idx : 0;
  const prevDest =
    COSMIC_DESTINATIONS[
      (currentIdx - 1 + COSMIC_DESTINATIONS.length) % COSMIC_DESTINATIONS.length
    ];
  const nextDest =
    COSMIC_DESTINATIONS[(currentIdx + 1) % COSMIC_DESTINATIONS.length];

  return (
    <aside
      aria-label="Destination navigation"
      className="relative z-10 border-t border-[var(--border-subtle)] bg-[#05070E]/82 py-8 backdrop-blur-sm sm:py-10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-3">
          <Link
            href={prevDest.href}
            data-warp-accent={prevDest.accentColor}
            className="focus-ring-nebula akriti-warp-source group flex min-h-14 items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[#070B18]/80 px-4 py-3 transition-colors hover:border-white/25"
          >
            <ArrowLeft
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:-translate-x-1"
              style={{ color: prevDest.accentColor }}
              aria-hidden="true"
            />
            <span className="min-w-0">
              <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Previous Sector
              </span>
              <span className="block truncate font-display text-sm font-bold text-[var(--text-primary)]">
                {prevDest.label} · {prevDest.cosmicName}
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_UNIVERSE_HUB_EVENT))}
            className="focus-ring-nebula inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl border border-[var(--border-nebula)]/55 bg-gradient-to-r from-[var(--accent-purple)]/18 to-[var(--accent-blue)]/14 px-5 py-3 font-mono text-xs uppercase tracking-[0.16em] text-[var(--text-primary)] transition-all hover:border-[var(--accent-blue)]/70 hover:brightness-110"
          >
            <Orbit className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
            <span>Explore Star Map</span>
          </button>

          <Link
            href={nextDest.href}
            data-warp-accent={nextDest.accentColor}
            className="focus-ring-nebula akriti-warp-source group flex min-h-14 items-center justify-end gap-3 rounded-xl border border-[var(--border-subtle)] bg-[#070B18]/80 px-4 py-3 text-right transition-colors hover:border-white/25"
          >
            <span className="min-w-0">
              <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Next Sector
              </span>
              <span className="block truncate font-display text-sm font-bold text-[var(--text-primary)]">
                {nextDest.label} · {nextDest.cosmicName}
              </span>
            </span>
            <ArrowRight
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
              style={{ color: nextDest.accentColor }}
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </aside>
  );
}
