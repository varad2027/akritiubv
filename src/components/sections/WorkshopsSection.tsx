"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  CalendarClock,
  Clock,
  ExternalLink,
  FlaskConical,
  MapPin,
  Minus,
  Plus,
  Sparkles,
  User,
  Waves,
  X,
} from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { Reveal, SectionReveal } from "@/components/motion/CosmicReveal";
import { WORKSHOPS_CONFIG } from "@/data/workshops";
import { COSMIC_EASE, interactiveCardHover } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { FestivalWorkshop } from "@/types/workshop";

const subscribeNoop = () => () => {};
const getTrueSnapshot = () => true;
const getFalseSnapshot = () => false;

interface HarmonicPreset {
  id: string;
  label: string;
  wavelength: string;
  freqHz: number;
  harmonics: number;
  accent: string;
  summary: string;
}

const HARMONIC_PRESETS: readonly HarmonicPreset[] = [
  {
    id: "ignition",
    label: "Ignition Band",
    wavelength: "λ 432 nm",
    freqHz: 432,
    harmonics: 2,
    accent: "#38BDF8",
    summary: "Baseline cryogenic carrier calibrated while official workshop tracks await confirmation.",
  },
  {
    id: "catalysis",
    label: "Catalysis Band",
    wavelength: "λ 518 nm",
    freqHz: 518,
    harmonics: 3,
    accent: "#22D3EE",
    summary: "Dual-phase interferometer resonance holding chamber telemetry open for ICT MARJ lab schedules.",
  },
  {
    id: "synthesis",
    label: "Synthesis Band",
    wavelength: "λ 640 nm",
    freqHz: 640,
    harmonics: 4,
    accent: "#A855F7",
    summary: "High-frequency containment harmonic aligned toward the Orbital Alliance relay below.",
  },
] as const;

interface ApparatusBay {
  id: string;
  code: string;
  label: string;
  status: string;
  detail: string;
}

const APPARATUS_BAYS: readonly ApparatusBay[] = [
  {
    id: "sessions",
    code: "BAY-01",
    label: "Hands-On Sessions",
    status: "Awaiting Confirmation",
    detail:
      "Official workshop titles, technical syllabi, and lab capacities are pending confirmation from ICT MARJ.",
  },
  {
    id: "mentors",
    code: "BAY-02",
    label: "Mentor Protocol",
    status: "To Be Announced",
    detail:
      "Verified mentor and speaker assignments will populate this chamber deck strictly upon official release.",
  },
  {
    id: "access",
    code: "BAY-03",
    label: "Portal Access",
    status: "Not Yet Open",
    detail:
      "No workshop registration is open yet. Confirmed portal schedules will appear here once finalized.",
  },
] as const;

function buildOscilloscopePath(freqHz: number, harmonics: number): string {
  const width = 360;
  const midY = 44;
  const cycles = 2.2 + (freqHz - 360) / 140;
  const pts: string[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const x = (t * width).toFixed(1);
    const wave =
      Math.sin(t * Math.PI * 2 * cycles) * 18 +
      Math.cos(t * Math.PI * 2 * cycles * harmonics) * 7;
    const y = (midY + wave).toFixed(1);
    pts.push(`${i === 0 ? "M" : "L"}${x} ${y}`);
  }
  return pts.join(" ");
}

/**
 * Sector 05: Workshops — Experimental Research Chamber.
 * Built as an interactive scientific instrument console with real-time harmonic
 * frequency controls, live oscilloscope traces, and inspectable chamber bays,
 * while strictly keeping unconfirmed workshop details pending.
 */
export function WorkshopsSection() {
  const isMounted = useSyncExternalStore(
    subscribeNoop,
    getTrueSnapshot,
    getFalseSnapshot,
  );
  const shouldReduceMotion = useReducedMotion();
  const { emitCosmicPulse, setGravityWell, reportInteraction } = useUniverse();

  const [selectedWorkshop, setSelectedWorkshop] =
    useState<FestivalWorkshop | null>(null);
  const [presetId, setPresetId] = useState<string>("ignition");
  const [freqHz, setFreqHz] = useState<number>(432);
  const [activeBayId, setActiveBayId] = useState<string>("sessions");
  const [chamberExcited, setChamberExcited] = useState(false);

  const apparatusRef = useRef<HTMLDivElement | null>(null);
  const exciteTimerRef = useRef<number | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const activePreset =
    HARMONIC_PRESETS.find((p) => p.id === presetId) ?? HARMONIC_PRESETS[0];
  const activeBay =
    APPARATUS_BAYS.find((b) => b.id === activeBayId) ?? APPARATUS_BAYS[0];

  const primaryWavePath = useMemo(
    () => buildOscilloscopePath(freqHz, activePreset.harmonics),
    [freqHz, activePreset.harmonics],
  );
  const harmonicWavePath = useMemo(
    () => buildOscilloscopePath(freqHz * 1.15, activePreset.harmonics + 1),
    [freqHz, activePreset.harmonics],
  );

  useEffect(() => {
    return () => {
      if (exciteTimerRef.current !== null) {
        window.clearTimeout(exciteTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!selectedWorkshop) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const raf = window.requestAnimationFrame(() => closeBtnRef.current?.focus());

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedWorkshop(null);
        if (triggerRef.current?.isConnected) {
          window.requestAnimationFrame(() => triggerRef.current?.focus());
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedWorkshop]);

  const handleClose = () => {
    setSelectedWorkshop(null);
    if (triggerRef.current?.isConnected) {
      window.requestAnimationFrame(() => triggerRef.current?.focus());
    }
  };

  const triggerChamberResponse = (accent: string) => {
    const rect = apparatusRef.current?.getBoundingClientRect();
    const ox = rect
      ? (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth)
      : 0.4;
    const oy = rect
      ? (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight)
      : 0.5;

    reportInteraction(1600);
    setChamberExcited(true);
    if (exciteTimerRef.current !== null) window.clearTimeout(exciteTimerRef.current);
    exciteTimerRef.current = window.setTimeout(() => setChamberExcited(false), 1200);

    emitCosmicPulse({
      originX: ox,
      originY: oy,
      accentColor: accent,
      kind: "pulse",
    });

    if (!shouldReduceMotion) {
      setGravityWell({
        active: true,
        x: ox,
        y: oy,
        strength: 0.9,
        radius: 230,
        accentColor: accent,
      });
      window.setTimeout(() => setGravityWell(null), 900);
    }
  };

  const handleSelectPreset = (preset: HarmonicPreset) => {
    setPresetId(preset.id);
    setFreqHz(preset.freqHz);
    triggerChamberResponse(preset.accent);
  };

  const adjustFrequency = (delta: number) => {
    setFreqHz((prev) => {
      const next = Math.max(360, Math.min(720, prev + delta));
      return next;
    });
    reportInteraction(900);
  };

  return (
    <section
      id="workshops"
      aria-labelledby="workshops-heading"
      className="section-anchor relative z-10 border-b border-[var(--border-subtle)] bg-[#040812]/60 py-16 sm:py-24"
    >
      {/* Subtle Blueprint Grid Underlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(34,211,238,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(34,211,238,0.12) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-10 flex flex-col justify-between gap-5 border-b border-cyan-500/20 pb-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-cyan-300">
                <FlaskConical className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                <span>Sector 05 {"//"} Experimental Research Chamber</span>
              </div>
              <h2
                id="workshops-heading"
                className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
              >
                Enter the{" "}
                <span className="text-gradient-nebula">Knowledge Portals</span>
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {WORKSHOPS_CONFIG.subheading}
              </p>
            </div>

            <div className="inline-flex items-center gap-2.5 self-start border border-cyan-400/25 bg-[#030710]/90 px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-cyan-200 lg:self-auto">
              <Activity className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              <span>
                {WORKSHOPS_CONFIG.items.length > 0
                  ? `${WORKSHOPS_CONFIG.items.length} Portals Active`
                  : `Carrier ${freqHz} Hz · Standby`}
              </span>
            </div>
          </div>
        </Reveal>

        <SectionReveal>
          {WORKSHOPS_CONFIG.items.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {WORKSHOPS_CONFIG.items.map((workshop) => (
                <motion.div
                  key={workshop.id}
                  whileHover={shouldReduceMotion ? undefined : interactiveCardHover}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      triggerRef.current = e.currentTarget;
                      setSelectedWorkshop(workshop);
                    }}
                    aria-haspopup="dialog"
                    className="focus-ring-nebula group relative flex h-full w-full flex-col justify-between overflow-hidden border border-cyan-500/25 bg-[#040914]/90 p-6 text-left transition-colors hover:border-cyan-400/60"
                  >
                    <div className="space-y-3">
                      <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-300">
                        {workshop.category ?? "Knowledge Portal"}
                      </span>
                      <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                        {workshop.title}
                      </h3>
                      {workshop.description && (
                        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                          {workshop.description}
                        </p>
                      )}
                    </div>
                    {(workshop.date || workshop.venue || workshop.duration || workshop.fee) && (
                      <p className="mt-5 border-t border-cyan-500/20 pt-3 font-mono text-xs text-[var(--text-secondary)]">
                        {[
                          workshop.date,
                          workshop.duration,
                          workshop.venue,
                          workshop.fee,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </button>
                </motion.div>
              ))}
            </div>
          ) : (
            /* Laboratory Instrument Chamber — Distinct from generic glass card layouts */
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Central Oscilloscope & Harmonic Reactor Apparatus */}
              <div
                ref={apparatusRef}
                className="relative overflow-hidden border border-cyan-400/25 bg-[#03060E]/92 lg:col-span-7"
              >
                {/* Laboratory Corner Framing */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-cyan-400"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 border-cyan-400"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-violet-400/70"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-violet-400/70"
                />

                {/* Top Console Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cyan-400/20 bg-[#050B18] px-4 py-3 sm:px-6">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-cyan-200">
                    <Waves className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                    <span>APPARATUS-05 // HARMONIC CHAMBER</span>
                  </div>
                  <span
                    className="font-mono text-[10px] uppercase tracking-[0.18em]"
                    style={{ color: activePreset.accent }}
                  >
                    {activePreset.wavelength} · {freqHz} Hz
                  </span>
                </div>

                {/* Central Reactor Ring + Oscilloscope Waveform */}
                <div className="grid grid-cols-1 items-center gap-4 p-5 sm:grid-cols-12 sm:p-7">
                  {/* Left: Concentric Containment Ring Visualization */}
                  <div className="flex items-center justify-center sm:col-span-5">
                    <div className="relative flex h-44 w-44 items-center justify-center sm:h-48 sm:w-48">
                      <svg
                        viewBox="0 0 220 220"
                        className="h-full w-full"
                        aria-hidden="true"
                      >
                        <defs>
                          <radialGradient id="lab-core-glow" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor={activePreset.accent} stopOpacity="0.55" />
                            <stop offset="55%" stopColor="#7C3AED" stopOpacity="0.2" />
                            <stop offset="100%" stopColor="#03060E" stopOpacity="0" />
                          </radialGradient>
                        </defs>
                        <circle cx="110" cy="110" r="98" fill="url(#lab-core-glow)" />
                        <motion.circle
                          cx="110"
                          cy="110"
                          r={84 + activePreset.harmonics * 2}
                          fill="none"
                          stroke={activePreset.accent}
                          strokeOpacity="0.45"
                          strokeWidth="1.2"
                          strokeDasharray="6 6"
                          animate={shouldReduceMotion ? undefined : { rotate: 360 }}
                          transition={{
                            duration: Math.max(10, 44 - activePreset.harmonics * 7),
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          style={{ transformOrigin: "110px 110px" }}
                        />
                        <motion.circle
                          cx="110"
                          cy="110"
                          r="62"
                          fill="none"
                          stroke="#A855F7"
                          strokeOpacity="0.6"
                          strokeWidth="1.5"
                          strokeDasharray={`${10 + activePreset.harmonics * 4} 8`}
                          animate={shouldReduceMotion ? undefined : { rotate: -360 }}
                          transition={{
                            duration: Math.max(8, 28 - activePreset.harmonics * 4),
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          style={{ transformOrigin: "110px 110px" }}
                        />
                        <polygon
                          points="110,66 148,88 148,132 110,154 72,132 72,88"
                          fill="rgba(5, 11, 24, 0.78)"
                          stroke={activePreset.accent}
                          strokeWidth="1.3"
                        />
                        <motion.circle
                          cx="110"
                          cy="110"
                          r={chamberExcited ? 22 : 14}
                          fill={activePreset.accent}
                          fillOpacity="0.22"
                          animate={
                            shouldReduceMotion
                              ? undefined
                              : { scale: [1, 1.24, 1], opacity: [0.35, 0.8, 0.35] }
                          }
                          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                          style={{ transformOrigin: "110px 110px" }}
                        />
                        <circle cx="110" cy="110" r="5" fill={activePreset.accent} />
                      </svg>
                    </div>
                  </div>

                  {/* Right: Live Oscilloscope Trace + Frequency Controls */}
                  <div className="space-y-4 sm:col-span-7">
                    <div className="border border-cyan-400/20 bg-[#050A16] p-3">
                      <div className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
                        <span>OSC-TRACE // STANDING WAVE</span>
                        <span className="text-cyan-300">
                          {activePreset.harmonics}x HARMONIC
                        </span>
                      </div>
                      <svg
                        viewBox="0 0 360 88"
                        className="h-20 w-full"
                        aria-hidden="true"
                      >
                        <line
                          x1="0"
                          y1="44"
                          x2="360"
                          y2="44"
                          stroke="rgba(148,163,184,0.18)"
                          strokeDasharray="4 4"
                        />
                        <path
                          d={harmonicWavePath}
                          fill="none"
                          stroke="#A855F7"
                          strokeOpacity="0.48"
                          strokeWidth="1.2"
                        />
                        <path
                          d={primaryWavePath}
                          fill="none"
                          stroke={activePreset.accent}
                          strokeWidth="2"
                        />
                      </svg>
                    </div>

                    {/* Harmonic Band Switcher */}
                    <div
                      role="group"
                      aria-label="Chamber frequency bands"
                      className="grid grid-cols-3 gap-2"
                    >
                      {HARMONIC_PRESETS.map((preset) => {
                        const isSelected = preset.id === presetId;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleSelectPreset(preset)}
                            aria-pressed={isSelected}
                            className={cn(
                              "focus-ring-nebula min-h-11 border px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider transition-colors",
                              isSelected
                                ? "border-cyan-300 bg-cyan-400/15 text-white"
                                : "border-white/10 bg-[#050A16]/85 text-[var(--text-secondary)] hover:border-cyan-400/45 hover:text-white",
                            )}
                          >
                            {preset.label.split(" ")[0]}
                          </button>
                        );
                      })}
                    </div>

                    {/* Fine Frequency Calibration Bar */}
                    <div className="flex items-center gap-2 border border-white/10 bg-[#050A16] p-2">
                      <button
                        type="button"
                        onClick={() => adjustFrequency(-18)}
                        aria-label="Decrease chamber frequency"
                        className="focus-ring-nebula inline-flex h-11 w-11 shrink-0 items-center justify-center border border-white/10 bg-[#080F22] text-cyan-300 transition-colors hover:border-cyan-400/60 hover:text-white"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <div className="flex-1 px-1">
                        <label
                          htmlFor="workshop-freq-slider"
                          className="sr-only"
                        >
                          Chamber frequency control (Hz)
                        </label>
                        <input
                          id="workshop-freq-slider"
                          type="range"
                          min={360}
                          max={720}
                          step={6}
                          value={freqHz}
                          onChange={(e) => {
                            setFreqHz(Number(e.target.value));
                            reportInteraction(800);
                          }}
                          className="h-2 w-full cursor-pointer accent-cyan-400"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => adjustFrequency(18)}
                        aria-label="Increase chamber frequency"
                        className="focus-ring-nebula inline-flex h-11 w-11 shrink-0 items-center justify-center border border-white/10 bg-[#080F22] text-cyan-300 transition-colors hover:border-cyan-400/60 hover:text-white"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {activePreset.summary}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Experimental Instrument Bay Inspector + Pending Official Status */}
              <div className="flex flex-col justify-between gap-4 border border-white/10 bg-[#050914]/90 p-5 sm:p-7 lg:col-span-5">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 border border-cyan-400/35 bg-cyan-400/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-300">
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                      Portal Telemetry // Standby
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      ICT MARJ
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                      {WORKSHOPS_CONFIG.pendingTitle}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {WORKSHOPS_CONFIG.pendingMessage}
                    </p>
                  </div>

                  {/* Interactive Apparatus Bay Tabs */}
                  <div
                    role="tablist"
                    aria-label="Experimental bay status"
                    className="grid grid-cols-3 gap-2 border-t border-white/10 pt-4"
                  >
                    {APPARATUS_BAYS.map((bay) => {
                      const active = bay.id === activeBayId;
                      return (
                        <button
                          key={bay.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => {
                            setActiveBayId(bay.id);
                            triggerChamberResponse("#38BDF8");
                          }}
                          className={cn(
                            "focus-ring-nebula min-h-11 border px-2 py-2 text-left transition-colors",
                            active
                              ? "border-cyan-400/60 bg-cyan-400/12 text-white"
                              : "border-white/10 bg-[#040710] text-[var(--text-secondary)] hover:border-white/25",
                          )}
                        >
                          <span className="block font-mono text-[9px] uppercase tracking-widest text-cyan-300">
                            {bay.code}
                          </span>
                          <span className="mt-0.5 block font-mono text-[11px] font-medium">
                            {bay.label.split(" ")[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    role="tabpanel"
                    aria-label={activeBay.label}
                    className="border border-cyan-400/20 bg-[#03060E] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-xs uppercase tracking-wider text-white">
                        {activeBay.label}
                      </p>
                      <span className="font-mono text-[11px] text-[var(--accent-orange)]">
                        {activeBay.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {activeBay.detail}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => triggerChamberResponse(activePreset.accent)}
                    className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 border border-cyan-400/45 bg-cyan-400/10 px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] text-cyan-100 transition-colors hover:border-cyan-300 hover:bg-cyan-400/20"
                  >
                    <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Pulse Chamber Carrier</span>
                  </button>

                  <Link
                    href="/events"
                    className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 border border-white/15 bg-[#080F22] px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] text-[var(--text-primary)] transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
                  >
                    <span>Confirmed Events</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          )}
        </SectionReveal>
      </div>

      {/* Accessible Workshop Preview Modal (active when official workshops exist) */}
      {isMounted &&
        createPortal(
          <AnimatePresence>
            {selectedWorkshop && (
              <div
                className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
                role="dialog"
                aria-modal="true"
                aria-labelledby="workshop-modal-title"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: shouldReduceMotion ? 0.05 : 0.2 }}
                  onClick={handleClose}
                  className="fixed inset-0 bg-[#03050B]/84 backdrop-blur-sm"
                  aria-hidden="true"
                />

                <motion.div
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 16 }}
                  transition={{ duration: 0.24, ease: COSMIC_EASE }}
                  className="relative z-10 max-h-[90svh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-[var(--border-subtle)] bg-[#080D1B] p-6 shadow-2xl sm:rounded-2xl"
                >
                  <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--accent-blue)]">
                        Knowledge Portal
                      </p>
                      <h3
                        id="workshop-modal-title"
                        className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]"
                      >
                        {selectedWorkshop.title}
                      </h3>
                    </div>
                    <button
                      ref={closeBtnRef}
                      type="button"
                      onClick={handleClose}
                      aria-label="Close workshop preview"
                      className="focus-ring-nebula inline-flex h-11 w-11 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[#05070E]/70 text-[var(--text-secondary)] hover:text-white"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-4 space-y-4">
                    {selectedWorkshop.description && (
                      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                        {selectedWorkshop.description}
                      </p>
                    )}

                    <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {selectedWorkshop.instructor && (
                        <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3">
                          <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                            <User className="h-3 w-3 text-[var(--accent-violet)]" aria-hidden="true" />
                            Instructor
                          </dt>
                          <dd className="mt-1 text-xs text-[var(--text-primary)]">
                            {selectedWorkshop.instructor}
                            {selectedWorkshop.instructorRole
                              ? ` — ${selectedWorkshop.instructorRole}`
                              : ""}
                          </dd>
                        </div>
                      )}
                      {selectedWorkshop.duration && (
                        <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3">
                          <dt className="font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                            Duration
                          </dt>
                          <dd className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                            {selectedWorkshop.duration}
                          </dd>
                        </div>
                      )}
                      {selectedWorkshop.capacity != null && (
                        <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3">
                          <dt className="font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                            Capacity
                          </dt>
                          <dd className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                            {selectedWorkshop.capacity} Seats
                          </dd>
                        </div>
                      )}
                      {selectedWorkshop.fee && (
                        <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3">
                          <dt className="font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                            Fee
                          </dt>
                          <dd className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                            {selectedWorkshop.fee}
                          </dd>
                        </div>
                      )}
                      {selectedWorkshop.eligibility && (
                        <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3 sm:col-span-2">
                          <dt className="font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                            Eligibility
                          </dt>
                          <dd className="mt-1 text-xs text-[var(--text-primary)]">
                            {selectedWorkshop.eligibility}
                          </dd>
                        </div>
                      )}
                      {selectedWorkshop.prerequisites && (
                        <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3 sm:col-span-2">
                          <dt className="font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                            Prerequisites
                          </dt>
                          <dd className="mt-1 text-xs text-[var(--text-primary)]">
                            {selectedWorkshop.prerequisites}
                          </dd>
                        </div>
                      )}
                      {selectedWorkshop.date && (
                        <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3">
                          <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                            <CalendarClock className="h-3 w-3 text-[var(--accent-blue)]" aria-hidden="true" />
                            Date
                          </dt>
                          <dd className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                            {selectedWorkshop.date}
                          </dd>
                        </div>
                      )}
                      {selectedWorkshop.time && (
                        <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3">
                          <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                            <Clock className="h-3 w-3 text-[var(--accent-blue)]" aria-hidden="true" />
                            Time
                          </dt>
                          <dd className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                            {selectedWorkshop.time}
                          </dd>
                        </div>
                      )}
                      {selectedWorkshop.venue && (
                        <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3">
                          <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                            <MapPin className="h-3 w-3 text-[var(--accent-orange)]" aria-hidden="true" />
                            Venue
                          </dt>
                          <dd className="mt-1 text-xs text-[var(--text-primary)]">
                            {selectedWorkshop.venue}
                          </dd>
                        </div>
                      )}
                    </dl>

                    {selectedWorkshop.materialsRequired &&
                      selectedWorkshop.materialsRequired.length > 0 && (
                        <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5">
                          <p className="font-mono text-[10px] uppercase text-[var(--text-secondary)]">
                            Materials Required
                          </p>
                          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                            {selectedWorkshop.materialsRequired.map((mat, idx) => (
                              <li key={idx}>{mat}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {selectedWorkshop.instructorBio && (
                      <p className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {selectedWorkshop.instructorBio}
                      </p>
                    )}

                    {(selectedWorkshop.status === "confirmed" ||
                      selectedWorkshop.registrationStatus === "open") &&
                      selectedWorkshop.registrationUrl && (
                        <a
                          href={selectedWorkshop.registrationUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="focus-ring-nebula inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-orange)] px-4 py-2.5 text-sm font-semibold text-white"
                        >
                          <span>Register for Workshop</span>
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
