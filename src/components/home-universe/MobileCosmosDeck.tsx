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
  exploredEventIds: readonly string[];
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
 * Mobile-First Touch Celestial Exploration Deck (< 768px).
 * Anchors the interactive Active Portal Card right below the Touch Singularity
 * so visitors explore all 6 Sectors, 8 Event Worlds, and cosmic phenomena smoothly
 * without scrolling back and forth to read selection updates.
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
  exploredEventIds,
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
    <div className="md:hidden relative z-10 px-4 pt-2 pb-24 space-y-4">
      {/* Compact Touch Singularity Pulse Banner */}
      <div className="relative rounded-3xl border border-white/12 bg-[#050814]/82 backdrop-blur-md p-4 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-8 h-36 w-36 rounded-full blur-2xl"
          style={{
            background: flareActive
              ? "radial-gradient(circle, rgba(249,115,22,0.62) 0%, rgba(232,121,249,0.3) 55%, transparent 75%)"
              : "radial-gradient(circle, rgba(56,189,248,0.3) 0%, rgba(168,85,247,0.22) 55%, transparent 75%)",
          }}
        />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onIgniteSingularity}
            aria-label={`Touch Singularity Core — Stage ${ignitionStage} of 3`}
            className="min-h-11 flex items-center gap-3 text-left cursor-pointer group"
          >
            <span
              className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all ${
                flareActive
                  ? "border-orange-300 bg-orange-500/30 shadow-[0_0_22px_rgba(249,115,22,0.65)] scale-105"
                  : "border-orange-400/45 bg-orange-500/15"
              }`}
            >
              <Zap className="h-4 w-4 text-orange-300" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-mono text-[10px] tracking-[0.18em] uppercase text-orange-300">
                Tap Core · Stage {Math.min(ignitionStage, 3)}/3
              </span>
              <span className="block font-mono text-[11px] text-white/80">
                {SITE_INFO.datesLabel} · {exploredCount}/{totalEventsCount} Events
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent(OPEN_UNIVERSE_HUB_EVENT))}
            className="min-h-11 shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/15 px-3 py-2 text-xs font-medium text-sky-100 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Hub</span>
          </button>
        </div>
      </div>

      {/* Mode Switcher Tabs (Always Anchored Near Top Thumb Reach) */}
      <div
        role="tablist"
        aria-label="Mobile Cosmic Exploration Decks"
        className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-[#050814]/88 p-1.5"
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
              className={`min-h-11 rounded-xl px-2 py-2 text-[11px] font-mono tracking-wider uppercase transition-colors cursor-pointer ${
                active
                  ? "bg-white/[0.14] text-white border border-white/25"
                  : "text-white/65 hover:text-white border border-transparent"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Deck 1: Immediate Active Sector Card + 6-Sector Selector */}
      {deckTab === "sectors" && (
        <div className="space-y-3.5">
          <div className="rounded-3xl border border-white/15 bg-[#060B18]/92 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span
                className="font-mono text-[10px] tracking-[0.18em] uppercase"
                style={{ color: activeSector.accentColor }}
              >
                {activeSector.code} {"//"} {activeSector.cosmicName}
              </span>
              <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[9px] text-white/75">
                {activeSector.statusTag}
              </span>
            </div>

            <div>
              <h2 className="font-display text-base font-bold text-white">
                {activeSector.headline}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {activeSector.description}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 pt-1">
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
                className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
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
                className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-[11px] font-mono uppercase tracking-[0.14em] text-white/85 cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
                <span>Supercharge Wormhole Jump</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {SPATIAL_SECTORS.map((sec) => {
              const selected = sec.id === activeSector.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setSelectedSectorId(sec.id)}
                  aria-pressed={selected}
                  className={`min-h-12 flex flex-col items-start justify-center rounded-2xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                    selected
                      ? "bg-white/[0.11] border-white/40"
                      : "bg-[#060B18]/80 border-white/10"
                  }`}
                  style={
                    selected
                      ? { boxShadow: `0 0 18px -6px ${sec.accentColor}` }
                      : undefined
                  }
                >
                  <span
                    className="font-mono text-[9px] tracking-[0.16em] uppercase"
                    style={{ color: sec.accentColor }}
                  >
                    {sec.code}
                  </span>
                  <span className="mt-0.5 font-display text-xs font-bold text-white">
                    {sec.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Deck 2: Immediate Active Event World Card + 8 Planetary Tiles */}
      {deckTab === "events" && (
        <div className="space-y-3.5">
          <div className="rounded-3xl border border-white/15 bg-[#060B18]/92 p-4 space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 shrink-0 rounded-full border border-white/20 bg-[#050814] p-1.5">
                <EventMotif
                  motif={activeEvent.motif}
                  primaryColor={activeEvent.accentColor}
                  secondaryColor={activeEvent.secondaryColor}
                  className="h-full w-full"
                />
              </div>
              <div className="min-w-0">
                <span
                  className="block font-mono text-[10px] tracking-[0.18em] uppercase"
                  style={{ color: activeEvent.accentColor }}
                >
                  {activeEvent.code} {"//"} CONFIRMED EVENT
                </span>
                <h2 className="font-display text-base font-bold text-white">
                  {activeEvent.name}
                </h2>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Confirmed destination in the {SITE_INFO.name} Constellation at {SITE_INFO.institution}. Full rules, timings, and venue details remain TBA.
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
              className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
              style={{
                background: `linear-gradient(120deg, ${activeEvent.accentColor}, ${activeEvent.secondaryColor})`,
              }}
            >
              <span>Enter {activeEvent.name} Portal</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {SPATIAL_EVENTS.map((evt) => {
              const selected = evt.id === activeEvent.id;
              const isExplored = exploredEventIds.includes(evt.id);
              return (
                <button
                  key={evt.id}
                  type="button"
                  onClick={() => setSelectedEventId(evt.id)}
                  aria-pressed={selected}
                  className={`min-h-14 flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition-all cursor-pointer ${
                    selected
                      ? "bg-white/[0.12] border-white/40"
                      : isExplored
                        ? "bg-white/[0.06] border-sky-400/35"
                        : "bg-[#060B18]/80 border-white/10"
                  }`}
                  style={
                    selected
                      ? { boxShadow: `0 0 18px -6px ${evt.accentColor}` }
                      : undefined
                  }
                >
                  <div className="h-9 w-9 shrink-0 rounded-full border border-white/15 bg-[#050814] p-1">
                    <EventMotif
                      motif={evt.motif}
                      primaryColor={evt.accentColor}
                      secondaryColor={evt.secondaryColor}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <span
                      className="block font-mono text-[9px] tracking-[0.14em]"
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
        </div>
      )}

      {/* Deck 3: Spatial Phenomena & Discoveries */}
      {deckTab === "phenomena" && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-white/10 bg-[#060B18]/85 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-purple-300">
                Harmonic Triad ({triadCount}/3) · Secrets {discoveredCount}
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
            <span className="flex items-center gap-2.5 text-xs font-medium text-white min-w-0 pr-2">
              <Link2 className="w-4 h-4 shrink-0 text-sky-300" aria-hidden="true" />
              <span className="truncate">
                Weave {activeSector.label} ↔ {activeEvent.name}
              </span>
            </span>
            <span className="font-mono text-[10px] shrink-0 uppercase tracking-[0.14em] text-sky-200">
              {bridgesCount > 0 ? `${bridgesCount} LINK` : "LINK"}
            </span>
          </button>

          <button
            type="button"
            onClick={onReplayIntro}
            className="min-h-11 w-full inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/75 motion-reduce:hidden cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Replay Supernova Intro</span>
          </button>
        </div>
      )}
    </div>
  );
}
