"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Orbit, Sparkles, X } from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { COSMIC_EASE } from "@/lib/motion";

/**
 * Unobtrusive peripheral interactive celestial anomaly ("Wandering Pulsar").
 * - Rewards curiosity when approached or focused by pulling nearby background stars
 *   into a gentle gravity well and unlocking Tier II `rogue-pulsar-signal`.
 * - Adapts on return activations to surface live multi-step alignment clues
 *   connecting the Hero/Constellation cores, Subspace Terminal, and Pulsars.
 * - Strictly 44x44px+ accessible touch target, keyboard-operable, and dismissible.
 */
export function HiddenCelestialAnomalies() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const {
    discoveredSecrets,
    exploredEventIds,
    totalEventsCount,
    recordSecretDiscovery,
    emitCosmicPulse,
    setGravityWell,
    reportInteraction,
  } = useUniverse();

  const [panelOpen, setPanelOpen] = useState(false);
  const [approached, setApproached] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const hasPulsar = discoveredSecrets.includes("rogue-pulsar-signal");
  const hasAlignment = discoveredSecrets.includes("celestial-alignment");
  const hasGenesis = discoveredSecrets.includes("genesis-reveal");
  const hasCore = discoveredSecrets.includes("central-star-resonance");
  const hasSubspace = discoveredSecrets.includes("subspace-ping");

  useEffect(() => {
    if (!panelOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPanelOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [panelOpen]);

  const activateWellFromButton = (strength: number) => {
    const el = buttonRef.current;
    if (!el || shouldReduceMotion) return;
    const rect = el.getBoundingClientRect();
    const nx = (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth);
    const ny = (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight);
    setGravityWell({
      active: true,
      x: nx,
      y: ny,
      strength,
      radius: 210,
      accentColor: hasGenesis ? "#E879F9" : "#A855F7",
    });
  };

  const clearWell = () => {
    setApproached(false);
    setGravityWell(null);
  };

  const handleActivate = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth);
    const oy = (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight);

    reportInteraction(2600);
    emitCosmicPulse({
      originX: ox,
      originY: oy,
      accentColor: hasAlignment ? "#22D3EE" : "#A855F7",
      kind: hasAlignment ? "constellation-shift" : "burst",
    });

    if (!hasPulsar) {
      recordSecretDiscovery(
        "rogue-pulsar-signal",
        "Wandering Pulsar Tracked",
        "Deep-space pulsar locked onto your exploration signature.",
        "#A855F7",
      );
    }

    setPanelOpen((prev) => !prev);
  };

  if (pathname === "/") {
    return null;
  }

  return (
    <div
      className={`pointer-events-none fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))] flex flex-col items-end gap-2 sm:bottom-20 sm:right-6 ${
        panelOpen ? "z-[45]" : "z-40"
      }`}
    >
      <AnimatePresence>
        {panelOpen && (
          <motion.div
            role="dialog"
            aria-label="Wandering Pulsar Resonance Clue"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.22, ease: COSMIC_EASE }}
            className="pointer-events-auto w-[min(18rem,calc(100vw-1.5rem))] rounded-xl border border-[var(--border-nebula)]/60 bg-[#070B18]/96 p-4 shadow-2xl backdrop-blur-xl sm:w-72"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles
                  className="h-3.5 w-3.5 text-[var(--accent-violet)]"
                  aria-hidden="true"
                />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-violet)]">
                  {hasGenesis
                    ? "Genesis Singularity Active"
                    : hasAlignment
                      ? "Harmonic Grid Synchronized"
                      : "Wandering Pulsar // Tier II"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                aria-label="Close pulsar clue"
                className="focus-ring-nebula -mr-2.5 -mt-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:text-white"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
              {hasGenesis
                ? "All eight confirmed portals and every cosmic harmonic are unified in full resonance."
                : hasAlignment
                  ? `Three planetary beacons synchronized. Explore all ${totalEventsCount} event portals (${exploredEventIds.length}/${totalEventsCount}) to trigger the final Genesis convergence.`
                  : "A rhythmic beacon echoes across the NEBULA GENESIS perimeter. Synchronize Core Star Resonance, Subspace Carrier, and this Pulsar to align the celestial grid."}
            </p>

            <div className="mt-3 space-y-1.5 border-t border-[var(--border-subtle)] pt-2.5 font-mono text-[10px] uppercase tracking-[0.16em]">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Wandering Pulsar</span>
                <span className="text-[var(--accent-violet)]">Locked</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Constellation Core</span>
                <span className={hasCore ? "text-[var(--accent-orange)]" : "text-[var(--text-secondary)]"}>
                  {hasCore ? "Aligned" : "Dormant"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Subspace Carrier</span>
                <span className={hasSubspace ? "text-[var(--accent-blue)]" : "text-[var(--text-secondary)]"}>
                  {hasSubspace ? "Aligned" : "Dormant"}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={buttonRef}
        type="button"
        onClick={handleActivate}
        onMouseEnter={() => {
          setApproached(true);
          activateWellFromButton(hasPulsar ? 0.95 : 0.72);
        }}
        onFocus={() => {
          setApproached(true);
          activateWellFromButton(hasPulsar ? 0.95 : 0.72);
        }}
        onMouseLeave={clearWell}
        onBlur={clearWell}
        aria-expanded={panelOpen}
        aria-label={
          hasPulsar
            ? "Inspect Wandering Pulsar resonance clue"
            : "Unidentified peripheral pulsar signal"
        }
        title={hasPulsar ? "Wandering Pulsar · Resonating" : "Investigate Cosmic Signal"}
        className="focus-ring-nebula pointer-events-auto group relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-[#070B18]/78 backdrop-blur-md transition-all duration-300 hover:border-[var(--accent-violet)]/65 hover:bg-[#0D1328]/92"
      >
        <span
          aria-hidden="true"
          className={`absolute inset-1 rounded-full border border-dashed transition-all duration-500 motion-reduce:hidden ${
            approached || hasPulsar
              ? "border-[var(--accent-violet)]/65 opacity-100 scale-105"
              : "border-[var(--accent-blue)]/30 opacity-45"
          }`}
        />
        <Orbit
          className={`h-4 w-4 transition-colors duration-300 ${
            hasGenesis
              ? "text-[var(--accent-magenta)]"
              : hasPulsar
                ? "text-[var(--accent-violet)]"
                : "text-[var(--accent-blue)]/80 group-hover:text-[var(--accent-violet)]"
          }`}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
