"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Sparkles } from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { EventMotif } from "@/components/events/EventMotif";
import { Reveal, SectionReveal } from "@/components/motion/CosmicReveal";
import { CONFIRMED_EVENTS } from "@/data/events";
import { cn } from "@/lib/utils";

const RADAR_COORDS: readonly { x: number; y: number }[] = [
  { x: 100, y: 82 },
  { x: 195, y: 56 },
  { x: 300, y: 78 },
  { x: 342, y: 146 },
  { x: 308, y: 224 },
  { x: 205, y: 248 },
  { x: 102, y: 220 },
  { x: 64, y: 148 },
] as const;

/**
 * ACT II — DISCOVERY (`#act-discovery`):
 * Interactive 8-star Discovery Radar paired with hover-reactive event portal cards
 * linking directly to each confirmed `/events/[slug]` page and full Constellation Explorer.
 */
export function HomeActDiscoverySection() {
  const { emitCosmicPulse, recordSecretDiscovery, reportInteraction } =
    useUniverse();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const tracedSetRef = useRef<Set<string>>(new Set([CONFIRMED_EVENTS[0].id]));

  const activeEvent = CONFIRMED_EVENTS[selectedIdx] ?? CONFIRMED_EVENTS[0];
  const activeAccent = activeEvent.constellationPosition.accentColor;

  const selectStar = (index: number, fromClick = false) => {
    setSelectedIdx(index);
    const evt = CONFIRMED_EVENTS[index];
    if (!evt) return;

    if (fromClick) {
      reportInteraction(1500);
      tracedSetRef.current.add(evt.id);
      if (tracedSetRef.current.size >= 3) {
        emitCosmicPulse({
          originX: 0.35,
          originY: 0.5,
          accentColor: "#38BDF8",
          kind: "constellation-shift",
        });
        recordSecretDiscovery(
          "constellation-lens-harmonic",
          "Constellation Lens Aligned",
          "Eight-star festival radar aligned cleanly onto target frequencies.",
          "#38BDF8",
        );
      }
    }
  };

  const radarStars = useMemo(
    () =>
      CONFIRMED_EVENTS.map((evt, idx) => ({
        evt,
        idx,
        pos: RADAR_COORDS[idx] ?? { x: 200, y: 150 },
      })),
    [],
  );

  return (
    <section
      id="act-discovery"
      aria-labelledby="act-discovery-heading"
      className="section-anchor relative z-10 border-b border-[var(--border-subtle)] bg-[#05070E]/34 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-blue)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent-orange)]" aria-hidden="true" />
                <span>Act II {"//"} Event Discovery</span>
              </div>
              <h2
                id="act-discovery-heading"
                className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
              >
                Eight Portals of <span className="text-gradient-nebula">Discovery</span>
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Every event orbits NEBULA GENESIS as a distinct star node. Inspect any
                discovery on the radar below or jump directly into its dedicated portal.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/events#constellation"
                data-warp-accent="#38BDF8"
                className="focus-ring-nebula akriti-warp-source inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-nebula)]/60 bg-[var(--accent-purple)]/18 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-white transition-all hover:border-[var(--accent-blue)]/75 hover:bg-[var(--accent-purple)]/28"
              >
                <Compass className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
                <span>Full Constellation</span>
              </Link>
              <Link
                href="/events#schedule"
                className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[#080D1D]/85 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-[var(--text-secondary)] transition-colors hover:border-white/25 hover:text-white"
              >
                <span>Mission Control</span>
              </Link>
            </div>
          </div>
        </Reveal>

        {/* Interactive Discovery Radar Lens */}
        <SectionReveal>
          <div className="nebula-surface mb-10 grid grid-cols-1 overflow-hidden rounded-2xl border border-[var(--border-subtle)] lg:grid-cols-12">
            {/* Radar Field */}
            <div className="relative flex flex-col justify-between border-b border-[var(--border-subtle)] bg-[#04060E]/90 p-5 sm:p-6 lg:col-span-5 lg:border-b-0 lg:border-r">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                <span>Radar // 08 Confirmed Stars</span>
                <span style={{ color: activeAccent }}>{activeEvent.code}</span>
              </div>

              <div className="relative mx-auto my-4 w-full max-w-[380px]">
                <svg
                  viewBox="0 0 400 300"
                  role="img"
                  aria-label="Interactive eight-star discovery radar"
                  className="h-auto w-full"
                >
                  <circle
                    cx="200"
                    cy="150"
                    r="112"
                    fill="none"
                    stroke="rgba(148,163,184,0.12)"
                    strokeDasharray="4 6"
                  />
                  <circle
                    cx="200"
                    cy="150"
                    r="64"
                    fill="none"
                    stroke="rgba(168,85,247,0.2)"
                  />

                  {/* Filaments */}
                  {radarStars.map(({ evt, idx, pos }) => {
                    const isSel = idx === selectedIdx;
                    return (
                      <line
                        key={evt.id}
                        x1="200"
                        y1="150"
                        x2={pos.x}
                        y2={pos.y}
                        stroke={
                          isSel
                            ? evt.constellationPosition.accentColor
                            : "rgba(148,163,184,0.22)"
                        }
                        strokeWidth={isSel ? 2 : 1}
                        strokeDasharray={isSel ? "none" : "4 4"}
                      />
                    );
                  })}

                  {/* Central Star */}
                  <circle cx="200" cy="150" r="14" fill="rgba(249,115,22,0.2)" />
                  <circle cx="200" cy="150" r="5" fill="#FFF7ED" />

                  {/* 8 Star Vertices */}
                  {radarStars.map(({ evt, idx, pos }) => {
                    const isSel = idx === selectedIdx;
                    const c = evt.constellationPosition.accentColor;
                    return (
                      <g
                        key={evt.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`Inspect ${evt.name} on discovery radar`}
                        aria-pressed={isSel}
                        onClick={() => selectStar(idx, true)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            selectStar(idx, true);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                      >
                        <circle cx={pos.x} cy={pos.y} r="22" fill="transparent" />
                        {isSel && (
                          <circle
                            cx={pos.x}
                            cy={pos.y}
                            r="14"
                            fill="none"
                            stroke={c}
                            strokeWidth="1.5"
                            strokeOpacity="0.8"
                          />
                        )}
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r={isSel ? 7 : 5}
                          fill={isSel ? "#FFFFFF" : c}
                        />
                        <text
                          x={pos.x}
                          y={pos.y + 18}
                          textAnchor="middle"
                          fill={isSel ? "#F4F6FB" : "#8FA2BC"}
                          fontSize="9.5"
                          fontFamily="monospace"
                        >
                          {evt.code}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <p className="font-mono text-[10px] tracking-wide text-[var(--text-muted)]">
                Tip: Trace three distinct event stars on the radar to align frequencies.
              </p>
            </div>

            {/* Active Lens Briefing Panel */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2.5">
                  <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em]">
                    <span style={{ color: activeAccent }}>{activeEvent.code}</span>
                    <span className="text-[var(--text-muted)]">{"//"}</span>
                    <span className="text-[var(--text-secondary)]">Confirmed Portal</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white sm:text-3xl">
                    {activeEvent.name}
                  </h3>
                  <p className="max-w-lg text-sm leading-relaxed text-[var(--text-secondary)]">
                    Confirmed discovery for AKRITI 4.0 at ICT MARJ. Official format, rules,
                    timing, and venue coordinates will be published on the dedicated event
                    page once finalized.
                  </p>
                </div>

                <div
                  className="flex h-24 w-32 shrink-0 items-center justify-center rounded-xl border bg-[#04060E]/90 p-2"
                  style={{ borderColor: `${activeAccent}45` }}
                >
                  <EventMotif
                    motif={activeEvent.visualIdentity.motif}
                    primaryColor={activeAccent}
                    secondaryColor={activeEvent.visualIdentity.secondaryColor}
                    className="h-full w-full"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      selectStar(
                        (selectedIdx - 1 + CONFIRMED_EVENTS.length) %
                          CONFIRMED_EVENTS.length,
                        true,
                      )
                    }
                    className="focus-ring-nebula inline-flex min-h-11 items-center rounded-lg border border-[var(--border-subtle)] bg-[#060A17] px-3.5 py-2 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:border-white/25 hover:text-white"
                  >
                    Prev Star
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      selectStar((selectedIdx + 1) % CONFIRMED_EVENTS.length, true)
                    }
                    className="focus-ring-nebula inline-flex min-h-11 items-center rounded-lg border border-[var(--border-subtle)] bg-[#060A17] px-3.5 py-2 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:border-white/25 hover:text-white"
                  >
                    Next Star
                  </button>
                </div>

                <Link
                  href={`/events/${activeEvent.slug}`}
                  data-warp-accent={activeAccent}
                  className="focus-ring-nebula akriti-warp-source inline-flex min-h-11 items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110"
                  style={{
                    background: `linear-gradient(90deg, ${activeEvent.visualIdentity.secondaryColor}, ${activeAccent})`,
                  }}
                >
                  <span>Enter {activeEvent.name}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </SectionReveal>

        {/* All 8 Hover-Reactive Portal Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CONFIRMED_EVENTS.map((evt, idx) => {
            const c = evt.constellationPosition.accentColor;
            const isSelected = idx === selectedIdx;
            return (
              <Link
                key={evt.id}
                href={`/events/${evt.slug}`}
                data-warp-accent={c}
                onMouseEnter={() => selectStar(idx, false)}
                onFocus={() => selectStar(idx, false)}
                className={cn(
                  "focus-ring-nebula akriti-warp-source nebula-surface group flex min-h-[176px] flex-col justify-between rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5",
                  isSelected
                    ? "border-white/30 bg-[#0B1226]/92"
                    : "hover:border-white/25",
                )}
                style={{
                  boxShadow: isSelected ? `0 12px 32px -18px ${c}88` : undefined,
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: c }}>
                    {evt.code}
                  </span>
                  <div className="h-12 w-16 rounded-lg border border-white/10 bg-[#04060E]/90 p-1">
                    <EventMotif
                      motif={evt.visualIdentity.motif}
                      primaryColor={c}
                      secondaryColor={evt.visualIdentity.secondaryColor}
                      className="h-full w-full"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)] group-hover:text-white">
                    {evt.name}
                  </h3>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                    Details & Rules Pending Confirmation
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-secondary)] group-hover:text-white">
                  <span>Open Portal</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                    style={{ color: c }}
                    aria-hidden="true"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
