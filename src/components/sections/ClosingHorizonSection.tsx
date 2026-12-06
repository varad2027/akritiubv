"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUp, Orbit, Sparkles } from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { Reveal } from "@/components/motion/CosmicReveal";
import { CONFIRMED_EVENTS } from "@/data/events";
import {
  COSMIC_EASE,
  interactiveButtonHover,
  interactiveButtonTap,
  stellarPulseAnimate,
  stellarPulseTransition,
} from "@/lib/motion";
import { SITE_INFO } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const HORIZON_ORBIT_POINTS = [
  { x: 180, y: 132 },
  { x: 315, y: 108 },
  { x: 455, y: 92 },
  { x: 590, y: 84 },
  { x: 850, y: 84 },
  { x: 985, y: 92 },
  { x: 1125, y: 108 },
  { x: 1260, y: 132 },
] as const;

/**
 * Sector 11: Closing Horizon — The Genesis Finale.
 * Culminates the visitor journey by quieting the surrounding space, converging
 * explored event nodes along the curved celestial horizon arc, allowing interactive
 * horizon ignition, and providing a curated Return to Origin transition back to Sector 01.
 */
export function ClosingHorizonSection() {
  const shouldReduceMotion = useReducedMotion();
  const { navigateWithWarp } = usePageTransition();
  const {
    exploredEventIds,
    discoveredSecrets,
    totalEventsCount,
    emitCosmicPulse,
    setGravityWell,
    recordSecretDiscovery,
    triggerSpecialTransition,
    reportInteraction,
  } = useUniverse();

  const [converged, setConverged] = useState(false);

  const handleReturnToOrigin = () => {
    reportInteraction(1800);
    emitCosmicPulse({
      originX: 0.5,
      originY: 0.85,
      accentColor: "#F97316",
      kind: "meteor-shower",
    });
    if (window.location.pathname === "/") {
      triggerSpecialTransition({
        style: "gravitational-collapse",
        accentColor: "#F97316",
        secondaryColor: "#38BDF8",
        durationMs: 740,
      });
      window.scrollTo({
        top: 0,
        behavior: shouldReduceMotion ? "auto" : "smooth",
      });
      window.history.replaceState(null, "", "#hero");
    } else {
      navigateWithWarp("/", {
        originX: 0.5,
        originY: 0.72,
        accentColor: "#F97316",
        secondaryColor: "#A855F7",
      });
    }
  };

  const handleConvergence = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth);
    const oy = (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight);

    setConverged(true);
    reportInteraction(2600);
    emitCosmicPulse({
      originX: ox,
      originY: oy,
      accentColor: "#F97316",
      kind: "supernova-pulse",
    });
    if (!shouldReduceMotion) {
      setGravityWell({
        active: true,
        x: ox,
        y: oy,
        strength: 1.15,
        radius: 280,
        accentColor: "#F97316",
      });
      window.setTimeout(() => setGravityWell(null), 1100);
    }
    recordSecretDiscovery(
      "horizon-apex-beacon",
      "Horizon Apex Illuminated",
      "You ignited the closing horizon beacon of AKRITI 4.0.",
      "#F97316",
    );
  };

  const hasExploredAll = exploredEventIds.length >= totalEventsCount;

  return (
    <section
      id="horizon"
      aria-labelledby="horizon-heading"
      className="section-anchor relative z-10 overflow-hidden bg-gradient-to-b from-[#04060D]/42 via-[#03050B]/84 to-[#020308] py-24 sm:py-32"
    >
      {/* Curved Cosmic Horizon Arc & Converging Event Orbit Nodes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 overflow-hidden"
      >
        <motion.div
          animate={stellarPulseAnimate}
          transition={stellarPulseTransition}
          className="mx-auto h-56 w-full max-w-5xl translate-y-20"
          style={{
            background: converged
              ? "radial-gradient(ellipse 65% 60% at 50% 62%, rgba(249,115,22,0.32) 0%, rgba(232,121,249,0.20) 38%, rgba(56,189,248,0.10) 60%, transparent 74%)"
              : "radial-gradient(ellipse 65% 60% at 50% 62%, rgba(249,115,22,0.20) 0%, rgba(168,85,247,0.14) 38%, rgba(56,189,248,0.07) 58%, transparent 72%)",
          }}
        />
        <svg
          viewBox="0 0 1440 160"
          preserveAspectRatio="none"
          className="h-32 w-full sm:h-48"
        >
          <defs>
            <linearGradient id="horizon-arc-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
              <stop offset="25%" stopColor="#38BDF8" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#F97316" stopOpacity="0.9" />
              <stop offset="75%" stopColor="#A855F7" stopOpacity="0.45" />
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
            stroke="url(#horizon-arc-stroke)"
            strokeWidth={converged ? "2.8" : "2.1"}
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

          {/* Explored Discovery Convergence Nodes along Horizon Arc */}
          {CONFIRMED_EVENTS.slice(0, HORIZON_ORBIT_POINTS.length).map((evt, idx) => {
            const pt = HORIZON_ORBIT_POINTS[idx];
            const isExplored = exploredEventIds.includes(evt.id);
            return (
              <g key={evt.id}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isExplored || converged ? 4.2 : 2.6}
                  fill={
                    isExplored
                      ? evt.constellationPosition.accentColor
                      : "rgba(148, 163, 184, 0.35)"
                  }
                />
                {(isExplored || converged) && (
                  <line
                    x1={pt.x}
                    y1={pt.y}
                    x2={720}
                    y2={84}
                    stroke={evt.constellationPosition.accentColor}
                    strokeOpacity={converged ? "0.35" : "0.18"}
                    strokeWidth="0.9"
                    strokeDasharray="3 6"
                  />
                )}
              </g>
            );
          })}

          <circle cx="720" cy="84" r={converged ? "6" : "4.5"} fill="#FFF7ED" />
          <motion.circle
            cx="720"
            cy="84"
            r="14"
            fill="#F97316"
            fillOpacity={converged ? "0.52" : "0.34"}
            animate={{ scale: [1, 1.55, 1], opacity: [0.35, 0.72, 0.35] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformOrigin: "720px 84px" }}
          />
        </svg>
      </div>

      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <Reveal>
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[#0A0F1F]/85 px-4 py-1.5 backdrop-blur-sm">
            <Sparkles
              className="h-3.5 w-3.5 text-[var(--accent-orange)]"
              aria-hidden="true"
            />
            <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--text-secondary)]">
              Sector 11 {"//"} The Genesis Finale
            </span>
          </div>

          <h2
            id="horizon-heading"
            className="mt-6 font-display text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl"
          >
            The Universe Is{" "}
            <span className="text-gradient-nebula">Just the Beginning.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl font-mono text-xs uppercase tracking-[0.22em] text-[var(--text-secondary)] sm:text-sm">
            Welcome to {SITE_INFO.name} — {SITE_INFO.theme}.
          </p>

          {/* Session Progress Finale Summary */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: COSMIC_EASE }}
            className="mx-auto mt-7 flex max-w-md flex-wrap items-center justify-center gap-4 rounded-xl border border-white/10 bg-[#060914]/82 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.16em]"
          >
            <span className="text-[var(--text-secondary)]">
              Portals Explored:{" "}
              <strong className="text-white">
                {exploredEventIds.length}/{totalEventsCount}
              </strong>
            </span>
            <span className="text-[var(--text-muted)]" aria-hidden="true">
              ·
            </span>
            <span className="text-[var(--text-secondary)]">
              Secrets Found:{" "}
              <strong className="text-[var(--accent-violet)]">
                {discoveredSecrets.length}
              </strong>
            </span>
            {hasExploredAll && (
              <span className="w-full text-[10px] text-[var(--accent-orange)]">
                Full Constellation Explored — Horizon Convergence Ready
              </span>
            )}
          </motion.div>

          {/* Actions: Explore, Return to Origin & Convergence Beacon (min 44x44px) */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <motion.div
              whileHover={shouldReduceMotion ? undefined : interactiveButtonHover}
              whileTap={shouldReduceMotion ? undefined : interactiveButtonTap}
            >
              <Link
                href="/events"
                className="focus-ring-nebula inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[var(--accent-purple)] via-[var(--accent-violet)] to-[var(--accent-blue)] px-6 py-3 text-sm font-semibold tracking-wide text-white shadow-[0_0_24px_rgba(124,58,237,0.32)] transition-all hover:brightness-110 active:scale-[0.985]"
              >
                <span>Explore Discoveries</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </motion.div>

            <motion.button
              type="button"
              whileHover={shouldReduceMotion ? undefined : interactiveButtonHover}
              whileTap={shouldReduceMotion ? undefined : interactiveButtonTap}
              onClick={handleReturnToOrigin}
              className="focus-ring-nebula inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[#0A0F1F]/88 px-5 py-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-blue)]/60 hover:text-[var(--accent-blue)] active:scale-[0.985]"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
              <span>Return to Origin</span>
            </motion.button>

            <button
              type="button"
              onClick={handleConvergence}
              aria-pressed={converged}
              aria-label="Ignite cosmic convergence at the Horizon Apex"
              title={converged ? "Convergence Active" : "Ignite Horizon Convergence"}
              className={cn(
                "focus-ring-nebula inline-flex h-12 min-w-12 items-center justify-center gap-2 rounded-full border px-4 font-mono text-xs uppercase tracking-wider transition-all active:scale-95",
                converged
                  ? "border-[var(--accent-orange)] bg-[var(--accent-orange)]/20 text-white shadow-[0_0_24px_rgba(249,115,22,0.45)]"
                  : "border-[var(--accent-orange)]/45 bg-[#0A0F1F]/85 text-[var(--accent-orange)] hover:scale-105 hover:border-[var(--accent-orange)] hover:shadow-[0_0_20px_rgba(249,115,22,0.45)]",
              )}
            >
              <Orbit className="h-4 w-4" aria-hidden="true" />
              <span>{converged ? "Converged" : "Converge"}</span>
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
