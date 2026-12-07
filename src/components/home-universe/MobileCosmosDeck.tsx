"use client";

import { useState, type MouseEvent } from "react";
import {
  ArrowRight,
  Compass,
  Eye,
  Flame,
  Link2,
  Orbit,
  Radio,
  RotateCcw,
  Sparkles,
  Zap,
} from "lucide-react";
import { EventMotif } from "@/components/events/EventMotif";
import {
  SPATIAL_EVENTS,
  SPATIAL_SECTORS,
  type SpatialEventNode,
  type SpatialSectorNode,
} from "@/components/home-universe/orreryData";
import { SITE_INFO, OPEN_UNIVERSE_HUB_EVENT } from "@/lib/navigation";

type MobileDeckTab = "sectors" | "events" | "phenomena";

interface MobileCosmosDeckProps {
  ignitionStage: number;
  flareActive: boolean;
  eclipseMode: boolean;
  triadState: readonly [boolean, boolean, boolean];
  anomalyFound: boolean;
  bridgesCount: number;
  discoveredCount: number;
  exploredCount: number;
  totalEventsCount: number;
  onIgniteSingularity: (e: MouseEvent<HTMLButtonElement>) => void;
  onToggleEclipse: () => void;
  onToggleTriad: (idx: 0 | 1 | 2, e: MouseEvent<HTMLButtonElement>) => void;
  onInspectAnomaly: (e: MouseEvent<HTMLButtonElement>) => void;
  onTriggerWeaverSample: (
    from: SpatialSectorNode | SpatialEventNode,
    to: SpatialSectorNode | SpatialEventNode,
    e: MouseEvent<HTMLButtonElement>,
  ) => void;
  onSuperchargeWarp: (
    href: string,
    accent: string,
    secondary: string,
    e: MouseEvent<HTMLButtonElement>,
  ) => void;
  onWarpNavigate: (
    href: string,
    accent: string,
    secondary: string,
    e: MouseEvent<HTMLElement>,
  ) => void;
  onReplayIntro: () => void;
}

/**
 * Dedicated Mobile & Narrow Viewport Touch Exploration Architecture (< 768px).
 * Built specifically for touch exploration with swipe-accessible celestial nodes,
 * live Singularity gyro pulse, harmonic locks, and 44px+ portal warp targets.
 */
export function MobileCosmosDeck({
  ignitionStage,
  flareActive,
  eclipseMode,
  triadState,
  anomalyFound,
  bridgesCount,
  discoveredCount,
  exploredCount,
  totalEventsCount,
  onIgniteSingularity,
  onToggleEclipse,
  onToggleTriad,
  onInspectAnomaly,
  onTriggerWeaverSample,
  onSuperchargeWarp,
  onWarpNavigate,
  onReplayIntro,
}: MobileCosmosDeckProps) {
  const [deckTab, setDeckTab] = useState<MobileDeckTab>("sectors");
  const [selectedSectorId, setSelectedSectorId] = useState(SPATIAL_SECTORS[0].id);
  const [selectedEventId, setSelectedEventId] = useState(SPATIAL_EVENTS[0].id);

  const activeSector =
    SPATIAL_SECTORS.find((s) => s.id === selectedSectorId) ?? SPATIAL_SECTORS[0];
  const activeEvent =
    SPATIAL_EVENTS.find((e) => e.id === selectedEventId) ?? SPATIAL_EVENTS[0];
  const triadCount = triadState.filter(Boolean).length;

  return (
    <div className="md:hidden relative z-10 px-4 pt-4 pb-24 space-y-5">
      {/* Mobile Identity + Touch Singularity Gyro */}
      <div className="rounded-3xl border border-white/10 bg-[#050814]/80 backdrop-blur-md p-5 overflow-hidden relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 right-0 h-44 w-44 rounded-full blur-2xl"
          style={{
            background: flareActive
              ? "radial-gradient(circle, rgba(249,115,22,0.55) 0%, rgba(232,121,249,0.28) 55%, transparent 75%)"
              : "radial-gradient(circle, rgba(56,189,248,0.28) 0%, rgba(168,85,247,0.2) 55%, transparent 75%)",
          }}
        />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-orange-300">
              {SITE_INFO.institution} {"//"} {SITE_INFO.theme}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-white/70">
              {SITE_INFO.datesLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={onIgniteSingularity}
            aria-label={`Touch Singularity Core — Stage ${ignitionStage} of 3`}
            className={`min-h-11 min-w-11 shrink-0 inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2 text-xs font-mono uppercase tracking-[0.14em] transition-all cursor-pointer ${
              flareActive
                ? "border-orange-300 bg-orange-500/25 text-orange-100 shadow-[0_0_24px_rgba(249,115,22,0.5)]"
                : "border-white/20 bg-white/[0.06] text-white"
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
            <span>Core {Math.min(ignitionStage, 3)}/3</span>
          </button>
        </div>

        <p className="relative z-10 mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          {SITE_INFO.subtitle}
        </p>

        {/* Quick Stats + Hub / Replay */}
        <div className="relative z-10 mt-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-sky-300">
            EXPLORED {exploredCount}/{totalEventsCount}
          </span>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10px] tracking-[0.14em] text-purple-300">
            DISCOVERIES {discoveredCount}
          </span>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent(OPEN_UNIVERSE_HUB_EVENT))}
            className="ml-auto inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/15 px-3 py-2 text-xs font-medium text-sky-100 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Universe Hub</span>
          </button>
        </div>
      </div>

      {/* 3-Deck Touch Navigation Bar */}
      <div
        role="tablist"
        aria-label="Mobile Cosmic Exploration Decks"
        className="grid grid-cols-3 gap-2 rounded-2xl border border-white/10 bg-[#050814]/85 p-1.5"
      >
        {(
          [
            { id: "sectors", label: "6 Sectors" },
            { id: "events", label: "8 Events" },
            { id: "phenomena", label: "Phenomena" },
          ] as const
        ).map((tab) => {
          const active = deckTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setDeckTab(tab.id)}
              className={`min-h-11 rounded-xl px-2 py-2 text-xs font-mono tracking-wider uppercase transition-colors cursor-pointer ${
                active
                  ? "bg-white/[0.12] text-white border border-white/25"
                  : "text-white/65 hover:text-white border border-transparent"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Deck 1: All 6 Destination Portals */}
      {deckTab === "sectors" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            {SPATIAL_SECTORS.map((sec) => {
              const selected = sec.id === activeSector.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setSelectedSectorId(sec.id)}
                  aria-pressed={selected}
                  className={`min-h-12 flex flex-col items-start justify-between rounded-2xl border p-3.5 text-left transition-all cursor-pointer ${
                    selected
                      ? "bg-white/[0.1] border-white/35"
                      : "bg-[#060B18]/80 border-white/10"
                  }`}
                  style={
                    selected
                      ? { boxShadow: `0 0 20px -8px ${sec.accentColor}` }
                      : undefined
                  }
                >
                  <span
                    className="font-mono text-[10px] tracking-[0.16em] uppercase"
                    style={{ color: sec.accentColor }}
                  >
                    {sec.code}
                  </span>
                  <span className="mt-1 font-display text-sm font-bold text-white">
                    {sec.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Sector Telemetry Panel */}
          <div className="rounded-3xl border border-white/15 bg-[#060B18]/92 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span
                className="font-mono text-[10px] tracking-[0.18em] uppercase"
                style={{ color: activeSector.accentColor }}
              >
                {activeSector.cosmicName}
              </span>
              <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-white/75">
                {activeSector.statusTag}
              </span>
            </div>

            <div>
              <h2 className="font-display text-lg font-bold text-white">
                {activeSector.headline}
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {activeSector.description}
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={(e) =>
                  onWarpNavigate(
                    activeSector.href,
                    activeSector.accentColor,
                    activeSector.secondaryColor,
                    e,
                  )
                }
                className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white cursor-pointer"
                style={{
                  background: `linear-gradient(120deg, ${activeSector.accentColor}, ${activeSector.secondaryColor})`,
                }}
              >
                <span>{activeSector.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={(e) =>
                  onSuperchargeWarp(
                    activeSector.href,
                    activeSector.accentColor,
                    activeSector.secondaryColor,
                    e,
                  )
                }
                className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2.5 text-xs font-mono uppercase tracking-[0.14em] text-white/85 cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
                <span>Supercharge Wormhole Jump</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deck 2: All 8 Confirmed Event Worlds */}
      {deckTab === "events" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            {SPATIAL_EVENTS.map((evt) => {
              const selected = evt.id === activeEvent.id;
              return (
                <button
                  key={evt.id}
                  type="button"
                  onClick={() => setSelectedEventId(evt.id)}
                  aria-pressed={selected}
                  className={`min-h-14 flex items-center gap-2.5 rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                    selected
                      ? "bg-white/[0.11] border-white/35"
                      : "bg-[#060B18]/80 border-white/10"
                  }`}
                  style={
                    selected
                      ? { boxShadow: `0 0 20px -8px ${evt.accentColor}` }
                      : undefined
                  }
                >
                  <div className="h-9 w-9 shrink-0 rounded-xl border border-white/10 bg-[#050814] p-1">
                    <EventMotif
                      motif={evt.motif}
                      primaryColor={evt.accentColor}
                      secondaryColor={evt.secondaryColor}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <span
                      className="block font-mono text-[9px] tracking-[0.16em]"
                      style={{ color: evt.accentColor }}
                    >
                      {evt.code}
                    </span>
                    <span className="block font-display text-[11px] leading-tight font-semibold text-white">
                      {evt.name}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-3xl border border-white/15 bg-[#060B18]/92 p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 shrink-0 rounded-2xl border border-white/15 bg-[#050814] p-1.5">
                <EventMotif
                  motif={activeEvent.motif}
                  primaryColor={activeEvent.accentColor}
                  secondaryColor={activeEvent.secondaryColor}
                  className="h-full w-full"
                />
              </div>
              <div>
                <span
                  className="font-mono text-[10px] tracking-[0.18em] uppercase"
                  style={{ color: activeEvent.accentColor }}
                >
                  {activeEvent.code} {"//"} CONFIRMED EVENT
                </span>
                <h2 className="font-display text-lg font-bold text-white">
                  {activeEvent.name}
                </h2>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Confirmed destination in the AKRITI 4.0 Constellation at ICT MARJ. Full rules, timings, and venue details remain TBA pending official release.
            </p>

            <button
              type="button"
              onClick={(e) =>
                onWarpNavigate(
                  activeEvent.href,
                  activeEvent.accentColor,
                  activeEvent.secondaryColor,
                  e,
                )
              }
              className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white cursor-pointer"
              style={{
                background: `linear-gradient(120deg, ${activeEvent.accentColor}, ${activeEvent.secondaryColor})`,
              }}
            >
              <span>Enter {activeEvent.name} Portal</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Deck 3: Spatial Phenomena & Unexpected Discoveries */}
      {deckTab === "phenomena" && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-white/10 bg-[#060B18]/85 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-purple-300">
                Harmonic Triad ({triadCount}/3)
              </span>
              <Orbit className="w-4 h-4 text-purple-300" aria-hidden="true" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(["IGNITION", "FLUX", "RESONANCE"] as const).map((label, idx) => {
                const locked = triadState[idx as 0 | 1 | 2];
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={(e) => onToggleTriad(idx as 0 | 1 | 2, e)}
                    aria-pressed={locked}
                    className={`min-h-11 rounded-xl border px-2 py-2 font-mono text-[10px] tracking-[0.12em] uppercase cursor-pointer ${
                      locked
                        ? "border-fuchsia-400 bg-fuchsia-500/20 text-fuchsia-100"
                        : "border-white/15 bg-white/[0.04] text-white/70"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleEclipse}
            aria-pressed={eclipseMode}
            className="min-h-12 w-full flex items-center justify-between rounded-2xl border border-white/15 bg-[#060B18]/85 px-4 py-3 text-left cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-xs font-medium text-white">
              <Eye className="w-4 h-4 text-purple-300" aria-hidden="true" />
              <span>Void Eclipse Ley Lens</span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-purple-300">
              {eclipseMode ? "ACTIVE" : "OFF"}
            </span>
          </button>

          <button
            type="button"
            onClick={onInspectAnomaly}
            className="min-h-12 w-full flex items-center justify-between rounded-2xl border border-cyan-400/25 bg-cyan-500/10 px-4 py-3 text-left cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-xs font-medium text-white">
              <Radio className="w-4 h-4 text-cyan-300" aria-hidden="true" />
              <span>Inspect Rogue Anomaly Φ-04</span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-cyan-200">
              {anomalyFound ? "LOGGED" : "SCAN"}
            </span>
          </button>

          <button
            type="button"
            onClick={(e) =>
              onTriggerWeaverSample(activeSector, activeEvent, e)
            }
            className="min-h-12 w-full flex items-center justify-between rounded-2xl border border-sky-400/25 bg-sky-500/10 px-4 py-3 text-left cursor-pointer"
          >
            <span className="flex items-center gap-2.5 text-xs font-medium text-white">
              <Link2 className="w-4 h-4 text-sky-300" aria-hidden="true" />
              <span>
                Weave Filament ({activeSector.label} ↔ {activeEvent.name})
              </span>
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-sky-200">
              {bridgesCount > 0 ? `${bridgesCount} LINK` : "LINK"}
            </span>
          </button>

          <button
            type="button"
            onClick={onReplayIntro}
            className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/75 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Replay Supernova Intro</span>
          </button>
        </div>
      )}

      {/* Quick Accessible Links strip for Instant Scanning */}
      <div className="rounded-2xl border border-white/10 bg-[#050814]/70 px-4 py-3 flex items-center justify-between text-xs text-white/75">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] uppercase">
          <Sparkles className="w-3.5 h-3.5 text-orange-300" aria-hidden="true" />
          <span>All 8 Events & 6 Sectors Live</span>
        </span>
        <button
          type="button"
          onClick={onReplayIntro}
          className="font-mono text-[10px] uppercase tracking-[0.14em] text-sky-300 underline-offset-4 hover:underline cursor-pointer"
        >
          Replay Intro
        </button>
      </div>
    </div>
  );
}
