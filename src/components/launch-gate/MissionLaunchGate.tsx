"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Sparkles, Volume2, VolumeX, X } from "lucide-react";
import {
  StellarFormationVisual,
  type StellarStagePhase,
} from "@/components/home-editorial/StellarFormationVisual";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { useSafeReducedMotion } from "@/components/motion/CosmicReveal";
import {
  useMissionGate,
  type MissionGateStage,
} from "@/components/launch-gate/MissionGateContext";
import {
  createLaunchAudioController,
  type LaunchAudioController,
} from "@/lib/launchAudio";
import {
  COSMIC_EASE,
  LAUNCH_STREAK_EVENT,
  type LaunchStreakEventDetail,
} from "@/lib/motion";
import { SITE_INFO } from "@/lib/navigation";

const HOLD_DURATION_MS = 1850;
const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

const GATE_CHAPTERS = [
  { id: "void", code: "01", label: "Void" },
  { id: "nursery", code: "02", label: "Nursery" },
  { id: "collapse", code: "03", label: "Collapse" },
  { id: "protostar", code: "04", label: "Protostar" },
  { id: "fusion", code: "05", label: "Fusion" },
  { id: "star", code: "06", label: "Star Born" },
] as const;

const STAGE_LABEL: Record<MissionGateStage, string> = {
  standby: "Chapter 01 · The Void",
  charging: "Chapter 02–03 · Gravitational Collapse",
  ignition: "Chapter 04 · The Protostar",
  liftoff: "Chapter 05 · Hydrogen Fusion Ignition",
  "atmospheric-transition": "Chapter 05 · Radiance Sweeps the Cloud",
  "cosmic-reveal": "Chapter 06 · AKRITI 4.0 Star Born",
  "access-granted": "Starlight Revealed",
};

function dispatchLaunchStreak(detail: LaunchStreakEventDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<LaunchStreakEventDetail>(LAUNCH_STREAK_EVENT, { detail }),
  );
}

function formatDestinationBadge(pathname: string): string | null {
  if (!pathname || pathname === "/") return null;
  const cleaned = pathname.replace(/^\//, "").replace(/\//g, " // ").toUpperCase();
  return cleaned || null;
}

/**
 * Full-Screen Mission Genesis Launch Gate (`z-50`):
 * - Locks entire application behind a mandatory spacecraft launch facility before entry.
 * - Orchestrates 7-stage launch choreography (`standby` -> `charging` -> `ignition`
 *   -> `liftoff` -> `atmospheric-transition` -> `cosmic-reveal` -> `access-granted`).
 * - Supports mouse, touch (`touch-action: none`), and keyboard (`Space`/`Enter`) ignition,
 *   plus muted-by-default synthesized Web Audio soundscape and reduced-motion transition.
 */
export function MissionLaunchGate() {
  const {
    stage,
    setStage,
    hydrated,
    isAccessGranted,
    isReplay,
    targetPath,
    completeAccessGrant,
    cancelReplay,
  } = useMissionGate();
  const { emitCosmicPulse, reportInteraction } = useUniverse();
  const shouldReduceMotion = useSafeReducedMotion();

  const gateRef = useRef<HTMLDivElement | null>(null);
  const igniteBtnRef = useRef<HTMLButtonElement | null>(null);
  const audioRef = useRef<LaunchAudioController | null>(null);

  const chargeRatioRef = useRef(0);
  const isHoldingRef = useRef(false);
  const holdStartRef = useRef(0);
  const chargeRafRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const [chargePct, setChargePct] = useState(0);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [probeSpotted, setProbeSpotted] = useState(false);

  // Lazily instantiate audio controller cleanly
  const getAudio = useCallback(() => {
    if (!audioRef.current) {
      audioRef.current = createLaunchAudioController();
    }
    return audioRef.current;
  }, []);

  const clearChargeLoop = useCallback(() => {
    if (chargeRafRef.current !== null) {
      window.cancelAnimationFrame(chargeRafRef.current);
      chargeRafRef.current = null;
    }
  }, []);

  const clearSequenceTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  // Cleanup timers, audio, and particle streaks cleanly on unmount
  useEffect(() => {
    return () => {
      clearChargeLoop();
      clearSequenceTimers();
      dispatchLaunchStreak({ active: false, intensity: 0, phase: "idle" });
      audioRef.current?.dispose();
    };
  }, [clearChargeLoop, clearSequenceTimers]);

  // Reset charge state whenever entering standby cleanly (e.g. Replay Launch)
  useEffect(() => {
    if (stage === "standby" && chargeRatioRef.current >= 1) {
      const resetFrame = window.requestAnimationFrame(() => {
        chargeRatioRef.current = 0;
        setChargePct(0);
      });
      return () => window.cancelAnimationFrame(resetFrame);
    }
  }, [stage]);

  // Focus trap inside full-screen launch gate while active
  useEffect(() => {
    if (isAccessGranted || !hydrated) return;

    const focusFrame = window.requestAnimationFrame(() => {
      if (
        gateRef.current &&
        !gateRef.current.contains(document.activeElement)
      ) {
        igniteBtnRef.current?.focus({ preventScroll: true });
      }
    });

    const handleKeyTrap = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Tab" || !gateRef.current) return;
      const focusables = Array.from(
        gateRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);

      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      } else if (!gateRef.current.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyTrap);
    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", handleKeyTrap);
    };
  }, [hydrated, isAccessGranted]);

  const runPostIgnitionSequence = useCallback(() => {
    clearChargeLoop();
    clearSequenceTimers();
    isHoldingRef.current = false;
    chargeRatioRef.current = 1;
    setChargePct(100);
    reportInteraction(5200);

    // Chapter 04: The Protostar (Accretion disk & bipolar jets emerge)
    setStage("ignition");
    getAudio().playIgnitionAndLiftoff();
    emitCosmicPulse({
      originX: 0.62,
      originY: 0.52,
      accentColor: "#FB923C",
      kind: "flare",
    });
    if (!shouldReduceMotion) {
      dispatchLaunchStreak({
        active: true,
        intensity: 0.9,
        phase: "protostar-jets",
        originX: 0.62,
        originY: 0.5,
      });
    }

    // Reduced-motion short sequence preserves mandatory consent -> calm illumination
    if (shouldReduceMotion) {
      const tShort = window.setTimeout(() => {
        setStage("cosmic-reveal");
        getAudio().playCosmicReveal();
      }, 180);
      const tUnlock = window.setTimeout(() => {
        dispatchLaunchStreak({ active: false, intensity: 0, phase: "settled" });
        completeAccessGrant();
      }, 640);
      timersRef.current.push(tShort, tUnlock);
      return;
    }

    // Chapter 05A: Core reaches fusion threshold (white-gold radiance begins)
    const tLiftoff = window.setTimeout(() => {
      setStage("liftoff");
      dispatchLaunchStreak({
        active: true,
        intensity: 0.85,
        phase: "fusion-radiance",
        originX: 0.56,
        originY: 0.5,
      });
    }, 1450);

    // Chapter 05B: Sustained hydrogen fusion radiance illuminates the molecular cloud
    const tAtmospheric = window.setTimeout(() => {
      setStage("atmospheric-transition");
      dispatchLaunchStreak({
        active: true,
        intensity: 1,
        phase: "fusion-radiance",
        originX: 0.5,
        originY: 0.48,
      });
      emitCosmicPulse({
        originX: 0.5,
        originY: 0.48,
        accentColor: "#FDE68A",
        kind: "flare",
      });
    }, 2550);

    // Chapter 06: AKRITI 4.0 — A New Star Is Born
    const tReveal = window.setTimeout(() => {
      setStage("cosmic-reveal");
      getAudio().playCosmicReveal();
      dispatchLaunchStreak({
        active: true,
        intensity: 0.65,
        phase: "fusion-radiance",
        originX: 0.5,
        originY: 0.48,
      });
      emitCosmicPulse({
        originX: 0.5,
        originY: 0.48,
        accentColor: "#A855F7",
        kind: "constellation-shift",
      });
    }, 3650);

    // Unlock Homepage directly onto the Newborn Star Hero
    const tGrant = window.setTimeout(() => {
      dispatchLaunchStreak({ active: false, intensity: 0, phase: "settled" });
      completeAccessGrant();
    }, 5300);

    timersRef.current.push(tLiftoff, tAtmospheric, tReveal, tGrant);
  }, [
    clearChargeLoop,
    clearSequenceTimers,
    completeAccessGrant,
    emitCosmicPulse,
    getAudio,
    reportInteraction,
    setStage,
    shouldReduceMotion,
  ]);

  const beginHoldCharge = useCallback(() => {
    if (stage !== "standby" && stage !== "charging") return;

    if (shouldReduceMotion) {
      return;
    }

    isHoldingRef.current = true;
    clearChargeLoop();
    setStage("charging");
    reportInteraction(2200);

    const startRatio = chargeRatioRef.current;
    holdStartRef.current = performance.now() - startRatio * HOLD_DURATION_MS;
    let lastQuantized = -1;

    const tick = (now: number) => {
      if (!isHoldingRef.current) return;
      const ratio = Math.max(
        0,
        Math.min(1, (now - holdStartRef.current) / HOLD_DURATION_MS),
      );
      chargeRatioRef.current = ratio;
      const q = Math.round(ratio * 100);
      if (q !== lastQuantized) {
        lastQuantized = q;
        setChargePct(q);
        getAudio().updateCharge(ratio);
        dispatchLaunchStreak({
          active: true,
          intensity: 0.35 + ratio * 0.65,
          phase: "gravity-collapse",
          originX: 0.62,
          originY: 0.52,
        });
      }

      if (ratio >= 1) {
        runPostIgnitionSequence();
        return;
      }
      chargeRafRef.current = window.requestAnimationFrame(tick);
    };

    chargeRafRef.current = window.requestAnimationFrame(tick);
  }, [
    clearChargeLoop,
    getAudio,
    reportInteraction,
    runPostIgnitionSequence,
    setStage,
    shouldReduceMotion,
    stage,
  ]);

  const cancelHoldCharge = useCallback(() => {
    if (!isHoldingRef.current) return;
    isHoldingRef.current = false;
    clearChargeLoop();
    getAudio().stopCharge();

    if (chargeRatioRef.current >= 1) return;

    setStage("standby");
    const startRatio = chargeRatioRef.current;
    const decayStart = performance.now();
    const decayMs = 380;

    const tickDecay = (now: number) => {
      if (isHoldingRef.current) return;
      const t = Math.min(1, (now - decayStart) / decayMs);
      const next = startRatio * (1 - t);
      chargeRatioRef.current = next;
      setChargePct(Math.round(next * 100));
      dispatchLaunchStreak({
        active: next > 0.03,
        intensity: next * 0.5,
        phase: next > 0.03 ? "charging" : "idle",
      });
      if (t < 1) {
        chargeRafRef.current = window.requestAnimationFrame(tickDecay);
      } else {
        chargeRatioRef.current = 0;
        setChargePct(0);
        chargeRafRef.current = null;
      }
    };

    chargeRafRef.current = window.requestAnimationFrame(tickDecay);
  }, [clearChargeLoop, getAudio, setStage]);

  useEffect(() => {
    const onGlobalRelease = () => cancelHoldCharge();
    window.addEventListener("pointerup", onGlobalRelease);
    window.addEventListener("pointercancel", onGlobalRelease);
    window.addEventListener("blur", onGlobalRelease);
    return () => {
      window.removeEventListener("pointerup", onGlobalRelease);
      window.removeEventListener("pointercancel", onGlobalRelease);
      window.removeEventListener("blur", onGlobalRelease);
    };
  }, [cancelHoldCharge]);

  const handleToggleAudio = () => {
    const next = !audioEnabled;
    const active = getAudio().setEnabled(next);
    setAudioEnabled(active);
  };

  const handleHoldPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (shouldReduceMotion) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    beginHoldCharge();
  };

  const handleHoldKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (shouldReduceMotion) return;
    if (e.key !== " " && e.key !== "Enter") return;
    if (e.repeat) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    beginHoldCharge();
  };

  const handleHoldKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (shouldReduceMotion) return;
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    cancelHoldCharge();
  };

  if (isAccessGranted) {
    return null;
  }

  const destinationLabel = formatDestinationBadge(targetPath);
  const stellarPhase: StellarStagePhase =
    stage === "cosmic-reveal"
      ? "star"
      : stage === "liftoff" || stage === "atmospheric-transition"
        ? "fusion"
        : stage === "ignition"
          ? "protostar"
          : stage === "charging"
            ? chargePct >= 45
              ? "collapse"
              : "nursery"
            : "void";
  const activeGateChapterIdx = GATE_CHAPTERS.findIndex((c) => c.id === stellarPhase);

  const isInFlight =
    stage === "ignition" ||
    stage === "liftoff" ||
    stage === "atmospheric-transition" ||
    stage === "cosmic-reveal";
  const ringCircumference = 2 * Math.PI * 24;
  const ringOffset = ringCircumference * (1 - chargePct / 100);

  return (
    <div
      ref={gateRef}
      id="mission-launch-gate"
      data-ssr-gate={hydrated ? "false" : "true"}
      data-gate-stage={stage}
      role="dialog"
      aria-modal="true"
      aria-label="AKRITI 4.0 — From Dust to Starlight Experience"
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#03050C]/84 backdrop-blur-[1px]"
    >
      {/* Screen-Reader Launch Stage Announcements */}
      <span className="sr-only" role="status" aria-live="polite">
        {STAGE_LABEL[stage]}
      </span>

      {/* ========== DYNAMIC ATMOSPHERIC EVOLUTION OVER PERSISTENT STARFIELD ========== */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        {/* Nebula Canopy Fades Luminously Open During Cosmic Reveal */}
        <motion.div
          initial={{ opacity: 0.05, scale: 1.08 }}
          animate={{
            opacity:
              stage === "cosmic-reveal"
                ? 0.92
                : stage === "atmospheric-transition"
                  ? 0.42
                  : stage === "liftoff"
                    ? 0.16
                    : 0.05,
            scale: stage === "cosmic-reveal" ? 1 : 1.08,
          }}
          transition={{ duration: 1.3, ease: COSMIC_EASE }}
          className="absolute inset-0"
        >
          <Image
            src="/images/nebula-genesis-hero.jpg"
            alt=""
            fill
            priority
            sizes="(min-width: 1px) 100vw, 100vw"
            className="object-cover object-[60%_45%]"
          />
        </motion.div>

        {/* Atmospheric Nursery Illumination -> Sustained Hydrogen Fusion Radiance -> Radiant Cosmos */}
        <div
          className="absolute inset-0 transition-all duration-1000"
          style={{
            opacity: stage === "cosmic-reveal" ? 0.35 : 0.95,
            background:
              stage === "ignition"
                ? "radial-gradient(ellipse 85% 75% at 62% 52%, rgba(251,146,60,0.34), rgba(139,92,246,0.22) 44%, rgba(3,5,12,0.88) 82%)"
                : stage === "liftoff" || stage === "atmospheric-transition"
                  ? "radial-gradient(ellipse 92% 82% at 54% 48%, rgba(254,243,199,0.28), rgba(251,146,60,0.22) 32%, rgba(168,85,247,0.26) 58%, rgba(3,5,12,0.72) 86%)"
                  : `radial-gradient(ellipse 75% 65% at 62% 52%, rgba(139,92,246,${(0.06 + (chargePct / 100) * 0.28).toFixed(2)}), rgba(56,189,248,0.08) 46%, rgba(3,5,12,0.92) 82%)`,
          }}
        />

        {/* Hydrogen Fusion Illumination Wash (Warm White-Gold Radiance — Non-Explosive) */}
        {(stage === "liftoff" || stage === "atmospheric-transition" || stage === "cosmic-reveal") && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-1000"
            style={{
              opacity: stage === "atmospheric-transition" ? 0.92 : stage === "cosmic-reveal" ? 0.72 : 0.56,
              background:
                "radial-gradient(circle at 52% 48%, rgba(255,251,235,0.24) 0%, rgba(253,224,71,0.16) 22%, rgba(168,85,247,0.24) 48%, rgba(56,189,248,0.12) 68%, transparent 86%)",
            }}
          />
        )}

        {/* Contrast Vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#03050C]/70 via-transparent to-[#03050C]/85" />
      </div>

      {/* ========== TOP FACILITY HEADER BAR ========== */}
      <header className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-white/12 bg-[#070B18]/85"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 text-[#38BDF8]">
              <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.6" />
              <path
                d="M12 4L14.8 11.2L20 12L14.8 12.8L12 20L9.2 12.8L4 12L9.2 11.2L12 4Z"
                stroke="#A855F7"
                strokeWidth="1.4"
              />
              <circle cx="12" cy="12" r="1.6" fill="#F97316" />
            </svg>
          </span>
          <div className="leading-tight">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.22em] text-[#E2E8F0] sm:text-[11px]">
              {SITE_INFO.name} {"·"} {SITE_INFO.institution}
            </p>
            {destinationLabel && (
              <p className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#38BDF8]">
                Target Route // {destinationLabel}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleAudio}
            aria-pressed={audioEnabled}
            aria-label={audioEnabled ? "Mute launch facility audio" : "Enable synthesized launch audio"}
            className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full border border-white/14 bg-[#070B18]/85 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#CBD5E1] transition-colors hover:border-[#38BDF8]/60 hover:text-white cursor-pointer"
          >
            {audioEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#7E8FA6]" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{audioEnabled ? "Audio On" : "Muted"}</span>
          </button>

          {isReplay && (stage === "standby" || stage === "charging") && (
            <button
              type="button"
              onClick={cancelReplay}
              aria-label="Exit launch replay and return to site"
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/14 bg-[#070B18]/85 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#94A3B8] transition-colors hover:border-white/35 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Exit Replay</span>
            </button>
          )}
        </div>
      </header>

      {/* ========== CENTER STAGE: CONTINUOUS STAR FORMATION STORY (VOID -> NURSERY -> PROTOSTAR -> FUSION -> STAR) ========== */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-4 sm:px-6 lg:px-8">
        <div className="relative grid grid-cols-1 items-center gap-6 md:grid-cols-12 lg:gap-10">
          {/* Narrative Overlays During Sequential Star Formation */}
          {(stage === "ignition" || stage === "liftoff" || stage === "atmospheric-transition" || stage === "cosmic-reveal") && (
            <motion.div
              key={stage === "cosmic-reveal" ? "star-born" : stage === "ignition" ? "protostar" : "fusion"}
              initial={
                shouldReduceMotion
                  ? { opacity: 0.4 }
                  : { opacity: 0.35, scale: 0.96, y: 10 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: shouldReduceMotion ? 0.3 : 0.75, ease: COSMIC_EASE }}
              className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center space-y-3 px-4 text-center"
            >
              {stage === "cosmic-reveal" ? (
                <>
                  <p className="font-mono text-[11px] uppercase tracking-[0.34em] text-[#FDE68A]">
                    Chapter 06 {"//"} A New Star Is Born
                  </p>
                  <h2 className="font-display text-5xl font-bold tracking-[-0.03em] text-white sm:text-7xl lg:text-[5.5rem]">
                    AKRITI{" "}
                    <span className="text-gradient-nebula font-medium">4.0</span>
                  </h2>
                  <p className="font-display text-lg font-medium uppercase tracking-[0.3em] text-[#DDD6FE] sm:text-2xl">
                    {SITE_INFO.theme}
                  </p>
                  <p className="max-w-lg text-sm text-[#CBD5E1] sm:text-base">
                    From cosmic dust and gravity, a luminous new star illuminates the universe.
                  </p>
                </>
              ) : stage === "ignition" ? (
                <div className="mt-auto mb-8 max-w-xl rounded-full border border-[#FB923C]/35 bg-[#060914]/82 px-5 py-2.5 backdrop-blur-md">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#FDBA74]">
                    Chapter 04 {"//"} The Protostar
                  </p>
                  <p className="mt-1 text-xs text-[#E2E8F0] sm:text-sm">
                    Material gathers into a spinning accretion disk while bipolar jets carve through the cloud.
                  </p>
                </div>
              ) : (
                <div className="mt-auto mb-8 max-w-xl rounded-full border border-[#FDE68A]/45 bg-[#060914]/82 px-5 py-2.5 backdrop-blur-md">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#FEF08A]">
                    Chapter 05 {"//"} Stellar Ignition
                  </p>
                  <p className="mt-1 text-xs text-[#F8FAFC] sm:text-sm">
                    Deep within the core, hydrogen fusion begins — washing the surrounding nursery in steady starlight.
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* Left Stage: Story Opening & Hold Control (Fades gracefully cleanly when Protostar forms) */}
          <motion.div
            animate={{
              opacity: isInFlight ? 0 : 1,
              y: isInFlight ? -22 : 0,
            }}
            transition={{ duration: 0.55, ease: COSMIC_EASE }}
            className="order-2 md:order-1 md:col-span-6 lg:col-span-5 space-y-5 text-center md:text-left"
          >
                <div className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-[#070B18]/85 px-3.5 py-1.5 backdrop-blur-md">
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full transition-colors ${
                      stage === "charging"
                        ? "bg-[#A855F7] shadow-[0_0_8px_#A855F7]"
                        : "bg-[#38BDF8]/85"
                    }`}
                  />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#CBD5E1]">
                    {stage === "charging"
                      ? chargePct >= 45
                        ? "Chapter 03 · Gravitational Collapse"
                        : "Chapter 02 · The Stellar Nursery"
                      : "Chapter 01 · The Void"}
                  </span>
                </div>

                <div className="space-y-2.5">
                  <h2 className="font-display text-4xl font-bold tracking-[-0.04em] leading-[0.95] text-[#F5F6FA] sm:text-6xl lg:text-[4.5rem]">
                    AKRITI{" "}
                    <span className="text-gradient-nebula font-medium">
                      4.0
                    </span>
                  </h2>
                  <p className="font-display text-sm font-medium uppercase tracking-[0.26em] text-[#DDD6FE] sm:text-lg">
                    FROM DUST TO STARLIGHT
                  </p>
                </div>

                <p className="mx-auto max-w-md text-sm leading-relaxed text-[#A1B0C8] md:mx-0 sm:text-base">
                  {stage === "charging"
                    ? chargePct >= 45
                      ? "Gravity pulls interstellar gas inward into converging spiral arms while the warm central pocket condenses."
                      : "Towering cold molecular clouds of hydrogen and cosmic dust stir inside the dark interstellar nursery."
                    : "Beyond distant pinpoint stars lies an unlit expanse. Hold to gather diffuse primordial dust and witness starlight begin."}
                </p>

                {/* Primary Tactile Press-and-Hold Star Formation Control */}
                <div className="flex flex-col items-center gap-3 pt-1 md:items-start">
                  <button
                    ref={igniteBtnRef}
                    type="button"
                    onClick={() => {
                      if (shouldReduceMotion) runPostIgnitionSequence();
                    }}
                    onPointerDown={handleHoldPointerDown}
                    onPointerUp={cancelHoldCharge}
                    onPointerCancel={cancelHoldCharge}
                    onPointerLeave={cancelHoldCharge}
                    onKeyDown={handleHoldKeyDown}
                    onKeyUp={handleHoldKeyUp}
                    disabled={stage !== "standby" && stage !== "charging"}
                    aria-label={
                      shouldReduceMotion
                        ? "Begin Starlight Formation and enter AKRITI 4.0 website"
                        : `Hold to gather cosmic dust and initiate stellar formation (${chargePct}% condensed)`
                    }
                    style={{ touchAction: "none" }}
                    className={`focus-ring-nebula group relative inline-flex min-h-16 select-none items-center gap-4 overflow-hidden rounded-full border px-7 py-3.5 text-sm font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                      stage === "ignition"
                        ? "border-[#F97316] bg-[#F97316]/30 text-white shadow-[0_0_48px_rgba(249,115,22,0.55)]"
                        : stage === "charging"
                          ? "border-[#A855F7] bg-[#0B1224] text-white shadow-[0_0_40px_rgba(168,85,247,0.48)]"
                          : "border-white/25 bg-[#090F20]/95 text-[#F5F6FA] shadow-[0_0_32px_rgba(56,189,248,0.2)] hover:border-[#A855F7]/80 hover:bg-[#0E1834]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-[#38BDF8]/35 via-[#A855F7]/35 to-[#F97316]/45 transition-[width] duration-75"
                      style={{ width: `${chargePct}%` }}
                    />

                    <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center">
                      <svg viewBox="0 0 56 56" className="h-9 w-9 -rotate-90" aria-hidden="true">
                        <circle
                          cx="28"
                          cy="28"
                          r="24"
                          fill="none"
                          stroke="rgba(255,255,255,0.14)"
                          strokeWidth="2.6"
                        />
                        <circle
                          cx="28"
                          cy="28"
                          r="24"
                          fill="none"
                          stroke={
                            stage === "charging" || stage === "ignition"
                              ? "#A855F7"
                              : "#38BDF8"
                          }
                          strokeWidth="3.2"
                          strokeDasharray={ringCircumference}
                          strokeDashoffset={ringOffset}
                          strokeLinecap="round"
                        />
                      </svg>
                      <Sparkles
                        className={`absolute h-4 w-4 transition-colors ${
                          stage === "charging" || stage === "ignition"
                            ? "text-[#FDE68A]"
                            : "text-[#38BDF8]"
                        }`}
                        aria-hidden="true"
                      />
                    </span>

                    <span className="relative z-10 font-display tracking-[0.12em]">
                      {stage === "ignition"
                        ? "Protostar Forming..."
                        : stage === "charging"
                          ? `Gathering Dust · ${chargePct}%`
                          : shouldReduceMotion
                            ? "Begin Starlight"
                            : "Hold to Gather Matter"}
                    </span>
                  </button>

                  {!shouldReduceMotion && stage === "standby" && (
                    <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7E8FA6]">
                      Press & hold mouse, touch, or Space / Enter
                    </span>
                  )}
                </div>
              </motion.div>

              {/* Right/Top Centerpiece: Forming Star Protagonist Evolution */}
              <div className="order-1 md:order-2 md:col-span-6 lg:col-span-7 flex items-center justify-center">
                <motion.div
                  animate={
                    stage === "cosmic-reveal" && !shouldReduceMotion
                      ? { x: "26%", y: -8, scale: 0.78, opacity: 0.94 }
                      : stage === "liftoff" || stage === "atmospheric-transition"
                        ? { x: 0, y: 0, scale: 1.06, opacity: 1 }
                        : stage === "ignition"
                          ? { x: 0, y: 0, scale: 1.03, opacity: 1 }
                          : { x: 0, y: 0, scale: 1, opacity: 1 }
                  }
                  transition={{
                    duration: 1.05,
                    ease: COSMIC_EASE,
                  }}
                  className="h-[280px] w-[280px] sm:h-[360px] sm:w-[360px] md:h-[420px] md:w-[420px] lg:h-[500px] lg:w-[500px]"
                >
                  <StellarFormationVisual
                    phase={stellarPhase}
                    charge={chargePct / 100}
                    shouldReduceMotion={shouldReduceMotion}
                    probeSpotted={probeSpotted}
                    onSpotProbe={() => setProbeSpotted(true)}
                    className="h-full w-full"
                  />
                </motion.div>
              </div>
        </div>
      </div>

      {/* ========== BOTTOM OBSERVATORY STRIP & 6-CHAPTER PROGRESS TRACK ========== */}
      <footer className="relative z-20 mx-auto flex w-full max-w-7xl flex-col gap-2.5 border-t border-white/[0.08] px-4 py-3.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#7E8FA6] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <span>{SITE_INFO.institution} {"·"} Technical Festival</span>

        {/* Clear Six-Chapter Formation Indicator */}
        <ol
          aria-label="Stellar formation chapter progress"
          className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[9.5px] tracking-[0.14em]"
        >
          {GATE_CHAPTERS.map((ch, idx) => {
            const isActive = idx === activeGateChapterIdx;
            const isPast = idx < activeGateChapterIdx;
            return (
              <li
                key={ch.id}
                aria-current={isActive ? "step" : undefined}
                className={`inline-flex items-center gap-1 transition-colors ${
                  isActive
                    ? "text-[#FDE68A] font-semibold"
                    : isPast
                      ? "text-[#94A3B8]"
                      : "text-[#475569]"
                }`}
              >
                <span className={isActive ? "text-[#F97316]" : ""}>{ch.code}</span>
                <span className={isActive ? "inline" : "hidden md:inline"}>
                  {ch.label}
                </span>
              </li>
            );
          })}
        </ol>

        <span className="hidden lg:inline text-[#A1B0C8]">
          {probeSpotted ? "Observer Vessel Synced · " : ""}
          {stage === "atmospheric-transition" || stage === "liftoff"
            ? "Hydrogen Fusion Illuminating Cloud..."
            : stage === "cosmic-reveal"
              ? "AKRITI 4.0 Starlight Revealed"
              : stage === "ignition"
                ? "Protostellar Disk & Jets Active"
                : stage === "charging"
                  ? "Molecular Dust Condensing..."
                  : "Awaiting Matter Accretion"}
        </span>
      </footer>
    </div>
  );
}
