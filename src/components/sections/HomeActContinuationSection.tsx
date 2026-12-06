"use client";

import { useCallback, type MouseEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  Command,
  Compass,
  Flame,
  Radio,
  Sparkles,
} from "lucide-react";
import { Reveal, SectionReveal } from "@/components/motion/CosmicReveal";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import {
  SITE_INFO,
  OPEN_UNIVERSE_HUB_EVENT,
  OPEN_COMMAND_PALETTE_EVENT,
} from "@/lib/navigation";
import { CONTACT_CONFIG } from "@/data/contact";
import { interactiveButtonHover, interactiveButtonTap } from "@/lib/motion";

/**
 * ACT V — CONTINUATION (`#act-continuation`)
 * Luminous Cosmic Horizon capstone featuring the curved event-horizon arc,
 * live session telemetry, Horizon Beacon ignition, verified Contact status,
 * and effortless gateways across all primary destinations.
 */
export function HomeActContinuationSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const {
    exploredEventIds,
    totalEventsCount,
    discoveredSecrets,
    emitCosmicPulse,
    recordSecretDiscovery,
    reportInteraction,
  } = useUniverse();

  const horizonUnlocked = discoveredSecrets.includes("horizon-apex-beacon");
  const explorationRatio = `${exploredEventIds.length} / ${totalEventsCount}`;

  const handleIgniteBeacon = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const ox = (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth);
      const oy = (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight);
      emitCosmicPulse({
        originX: ox,
        originY: oy,
        accentColor: "#F97316",
        kind: "pulse",
      });
      recordSecretDiscovery(
        "horizon-apex-beacon",
        "Horizon Apex Beacon",
        "Cosmic horizon apex beacon ignited along the NEBULA GENESIS arc.",
        "#F97316",
      );
      reportInteraction(1600);
    },
    [emitCosmicPulse, recordSecretDiscovery, reportInteraction],
  );

  const handleOpenHub = useCallback(() => {
    window.dispatchEvent(new CustomEvent(OPEN_UNIVERSE_HUB_EVENT));
  }, []);

  const handleOpenCommand = useCallback(() => {
    window.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE_EVENT));
  }, []);

  return (
    <section
      id="act-continuation"
      aria-labelledby="act-continuation-heading"
      className="section-anchor relative z-10 overflow-hidden bg-gradient-to-b from-[#04060D]/42 via-[#03050B]/84 to-[#020308] pt-20 pb-28 sm:py-28 px-4 sm:px-6 lg:px-8"
    >
      {/* Curved Luminous Cosmic Horizon Arc Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 overflow-hidden"
      >
        <div
          className="mx-auto h-56 w-full max-w-5xl translate-y-20 transition-all duration-700"
          style={{
            background: horizonUnlocked
              ? "radial-gradient(ellipse 68% 62% at 50% 62%, rgba(249,115,22,0.34) 0%, rgba(232,121,249,0.22) 38%, rgba(56,189,248,0.12) 60%, transparent 74%)"
              : "radial-gradient(ellipse 65% 60% at 50% 62%, rgba(249,115,22,0.20) 0%, rgba(168,85,247,0.14) 38%, rgba(56,189,248,0.07) 58%, transparent 72%)",
          }}
        />
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="h-32 w-full sm:h-48"
        >
          <defs>
            <linearGradient id="home-horizon-arc-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
              <stop offset="25%" stopColor="#38BDF8" stopOpacity="0.48" />
              <stop offset="50%" stopColor="#F97316" stopOpacity="0.92" />
              <stop offset="75%" stopColor="#A855F7" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M120 156 Q 720 42 1320 156"
            fill="none"
            stroke="rgba(168, 85, 247, 0.25)"
            strokeWidth="1"
            strokeDasharray="4 10"
            className="motion-reduce:hidden"
          />
          <path
            d="M0 156 Q 720 12 1440 156"
            fill="none"
            stroke="url(#home-horizon-arc-stroke)"
            strokeWidth={horizonUnlocked ? "2.8" : "2.1"}
          />
          <path
            d="M0 156 Q 720 12 1440 156"
            fill="none"
            stroke="#E0F2FE"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="14 68"
            className="animate-filament-flow motion-reduce:hidden"
          />
          <circle cx="720" cy="84" r={horizonUnlocked ? "6.5" : "4.5"} fill="#FFF7ED" />
          <motion.circle
            cx="720"
            cy="84"
            r="14"
            fill="#F97316"
            fillOpacity={horizonUnlocked ? "0.52" : "0.32"}
            className="motion-reduce:opacity-45"
            animate={
              prefersReducedMotion
                ? undefined
                : { scale: [1, 1.5, 1], opacity: [0.35, 0.72, 0.35] }
            }
            transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "720px 84px" }}
          />
        </svg>
      </div>

      <div className="mx-auto max-w-6xl">
        <SectionReveal>
          <div className="rounded-3xl border border-white/10 bg-cosmic-surface/65 backdrop-blur-md p-6 sm:p-10 lg:p-12 shadow-[0_24px_80px_rgba(0,0,0,0.55)]">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-8">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/10 px-3.5 py-1.5 text-[11px] font-mono tracking-[0.22em] uppercase text-orange-300 mb-4">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>ACT V // THE HORIZON CONTINUES</span>
                </div>

                <h2
                  id="act-continuation-heading"
                  className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight"
                >
                  Chart Your Next Course Across{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-fuchsia-400 to-sky-400">
                    {SITE_INFO.name}
                  </span>
                </h2>

                <p className="mt-4 text-sm sm:text-base text-cosmic-muted leading-relaxed">
                  {SITE_INFO.theme} at {SITE_INFO.institution} extends beyond this landing horizon—jump straight into the eight confirmed competitions, launch the fullscreen Explore Universe Hub, or transmit an official inquiry.
                </p>
              </div>

              {/* Session Telemetry + Horizon Beacon Ignition */}
              <div className="flex flex-col gap-3 lg:min-w-[280px]">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                    <span className="block text-[10px] font-mono tracking-[0.18em] uppercase text-white/50">
                      EVENTS EXPLORED
                    </span>
                    <span className="mt-1 block font-display text-xl font-bold text-white tabular-nums">
                      {explorationRatio}
                    </span>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3">
                    <span className="block text-[10px] font-mono tracking-[0.18em] uppercase text-white/50">
                      DISCOVERIES
                    </span>
                    <span className="mt-1 block font-display text-xl font-bold text-orange-300 tabular-nums">
                      {discoveredSecrets.length}
                    </span>
                  </div>
                </div>

                <motion.button
                  type="button"
                  onClick={handleIgniteBeacon}
                  aria-pressed={horizonUnlocked}
                  whileHover={prefersReducedMotion ? undefined : interactiveButtonHover}
                  whileTap={prefersReducedMotion ? undefined : interactiveButtonTap}
                  className={`min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    horizonUnlocked
                      ? "border-orange-400/60 bg-orange-500/20 text-orange-200 shadow-[0_0_24px_-6px_rgba(249,115,22,0.7)]"
                      : "border-orange-400/35 bg-white/[0.05] text-white hover:bg-orange-500/15 hover:border-orange-400/55"
                  }`}
                >
                  <Flame className="w-4 h-4 text-orange-400" aria-hidden="true" />
                  <span>
                    {horizonUnlocked ? "Horizon Beacon Ignited" : "Ignite Horizon Beacon"}
                  </span>
                </motion.button>
              </div>
            </div>

            {/* Destination Gateways */}
            <Reveal delay={0.08}>
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <Link
                  href="/events"
                  className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-fuchsia-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_0_28px_-8px_rgba(249,115,22,0.75)] hover:brightness-110 transition-all"
                >
                  <span>Explore 8 Events</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={handleOpenHub}
                  className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border border-sky-400/35 bg-sky-500/15 px-4 py-3 text-sm font-medium text-white hover:bg-sky-500/25 hover:border-sky-300/60 transition-colors cursor-pointer"
                >
                  <Compass className="w-4 h-4 text-sky-300" aria-hidden="true" />
                  <span>Explore Universe Hub</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenCommand}
                  className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm font-medium text-white hover:bg-white/[0.1] hover:border-white/30 transition-colors cursor-pointer"
                >
                  <Command className="w-4 h-4 text-violet-300" aria-hidden="true" />
                  <span>Quick Command (Ctrl+K)</span>
                </button>

                <Link
                  href="/contact"
                  className="min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm font-medium text-white hover:bg-white/[0.1] hover:border-white/30 transition-colors"
                >
                  <Radio className="w-4 h-4 text-cyan-300" aria-hidden="true" />
                  <span>Establish Connection</span>
                </Link>
              </div>
            </Reveal>

            {/* Concise Contact Status Note */}
            <Reveal delay={0.12}>
              <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-4">
                <div className="flex items-start gap-3">
                  <span
                    className="mt-1.5 h-2 w-2 rounded-full bg-cyan-400 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-xs font-mono uppercase tracking-[0.16em] text-cyan-300">
                      {CONTACT_CONFIG.pendingTitle}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-cosmic-muted leading-relaxed">
                      {CONTACT_CONFIG.pendingMessage}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 self-start sm:self-center rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[11px] font-mono tracking-[0.16em] text-white/75">
                  {SITE_INFO.datesLabel}
                </span>
              </div>
            </Reveal>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
