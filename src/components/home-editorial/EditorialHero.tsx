"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, FastForward, Flame, RotateCcw } from "lucide-react";
import {
  SpacecraftLaunchVisual,
  type LaunchVisualPhase,
} from "@/components/home-editorial/SpacecraftLaunchVisual";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { useSafeReducedMotion } from "@/components/motion/CosmicReveal";
import {
  COSMIC_EASE,
  LAUNCH_STREAK_EVENT,
  MISSION_LAUNCH_STORAGE_KEY,
  REPLAY_LAUNCH_EVENT,
  type LaunchStreakEventDetail,
} from "@/lib/motion";
import { SITE_INFO } from "@/lib/navigation";

type MissionStage = "pad" | "charging" | "liftoff" | "orbit";

const HOLD_DURATION_MS = 1550;
const LIFTOFF_SEQUENCE_MS = 2300;

interface OrbitMote {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  color: string;
  delaySec: number;
  durationSec: number;
}

const ORBIT_STAR_MOTES: readonly OrbitMote[] = [
  { id: 1, leftPct: 38, topPct: 26, sizePx: 3, color: "#FEF3C7", delaySec: 0, durationSec: 8.6 },
  { id: 2, leftPct: 62, topPct: 22, sizePx: 2.5, color: "#38BDF8", delaySec: 1.4, durationSec: 10.4 },
  { id: 3, leftPct: 74, topPct: 36, sizePx: 3.5, color: "#FB923C", delaySec: 0.6, durationSec: 9.2 },
  { id: 4, leftPct: 28, topPct: 58, sizePx: 2.5, color: "#C084FC", delaySec: 2.1, durationSec: 11.2 },
  { id: 5, leftPct: 66, topPct: 68, sizePx: 3, color: "#38BDF8", delaySec: 3.2, durationSec: 9.8 },
  { id: 6, leftPct: 44, topPct: 76, sizePx: 2, color: "#FEF3C7", delaySec: 1.1, durationSec: 12.1 },
  { id: 7, leftPct: 24, topPct: 40, sizePx: 2, color: "#38BDF8", delaySec: 4.0, durationSec: 10.8 },
  { id: 8, leftPct: 79, topPct: 54, sizePx: 2.5, color: "#E879F9", delaySec: 2.7, durationSec: 11.5 },
];

function dispatchLaunchStreak(detail: LaunchStreakEventDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<LaunchStreakEventDetail>(LAUNCH_STREAK_EVENT, { detail }),
  );
}

/**
 * Mission Genesis Hero (`#hero`) — Launches the AKRITI 4.0 experience:
 * 1. Pre-launch pad: Detailed multi-stage spacecraft docked on launch gantry with
 *    tactile HOLD TO IGNITE (mouse, touch, keyboard) + Skip Launch + EVA Astronaut discovery.
 * 2. Launch transition: Engine blast, clamp retraction, pad drop-away, hyperspace
 *    vertical star trails, nebula entry veil, and AKRITI 4.0 — NEBULA GENESIS reveal.
 * 3. Settled Orbit: Cruising AKRITI-IV spacecraft flanking the luminous newborn star nebula
 *    with Explore Events CTA & Replay Launch.
 */
export function EditorialHero() {
  const shouldReduceMotion = useSafeReducedMotion();
  const { emitCosmicPulse, reportInteraction, setGravityWell } = useUniverse();
  const { navigateWithWarp } = usePageTransition();

  const heroRef = useRef<HTMLElement | null>(null);
  const backdropParallaxRef = useRef<HTMLDivElement | null>(null);
  const chargeProgressRef = useRef(0);
  const isHoldingRef = useRef(false);
  const holdStartRef = useRef(0);
  const chargeRafRef = useRef<number | null>(null);
  const liftoffTimersRef = useRef<number[]>([]);

  const [stage, setStage] = useState<MissionStage>("pad");
  const [chargePct, setChargePct] = useState(0);
  const [starResonant, setStarResonant] = useState(false);
  const [pulseBurstKey, setPulseBurstKey] = useState(0);
  const [astronautSpotted, setAstronautSpotted] = useState(false);
  const [statusMessage, setStatusMessage] = useState(
    "Mission Genesis launchpad armed. Hold to ignite main engines or skip directly to exploration.",
  );

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.09]);
  const bgOpacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 0.65, 0.25]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -30]);

  const clearChargeRaf = useCallback(() => {
    if (chargeRafRef.current !== null) {
      window.cancelAnimationFrame(chargeRafRef.current);
      chargeRafRef.current = null;
    }
  }, []);

  const clearLiftoffTimers = useCallback(() => {
    liftoffTimersRef.current.forEach((id) => window.clearTimeout(id));
    liftoffTimersRef.current = [];
  }, []);

  const markLaunchedInSession = useCallback(() => {
    try {
      window.sessionStorage.setItem(MISSION_LAUNCH_STORAGE_KEY, "1");
    } catch {
      // Ignore restricted storage contexts
    }
  }, []);

  // Returning visitors in the same session or arriving on deep section hashes skip pre-launch automatically
  useEffect(() => {
    const hash = window.location.hash;
    const isDeepHash = hash.length > 1 && hash !== "#hero";
    let alreadyLaunched = false;
    try {
      alreadyLaunched =
        window.sessionStorage.getItem(MISSION_LAUNCH_STORAGE_KEY) === "1";
    } catch {
      alreadyLaunched = false;
    }

    if (isDeepHash || alreadyLaunched) {
      const frame = window.requestAnimationFrame(() => {
        setStage("orbit");
        setChargePct(100);
        chargeProgressRef.current = 1;
        setStatusMessage("AKRITI 4.0 orbiting Nebula Genesis.");
      });
      return () => window.cancelAnimationFrame(frame);
    }
  }, []);

  // Multi-layer pointer parallax on desktop Orbit stage
  useEffect(() => {
    const heroEl = heroRef.current;
    const backdropEl = backdropParallaxRef.current;
    if (!heroEl || !backdropEl) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia("(pointer: fine)");

    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;
    let targetGx = 74;
    let targetGy = 47;
    let currGx = 74;
    let currGy = 47;
    let targetProx = 0;
    let currProx = 0;
    let rafId: number | null = null;
    let gravityActive = false;

    const canAnimate = () =>
      !motionQuery.matches &&
      finePointerQuery.matches &&
      window.innerWidth >= 1024 &&
      !document.hidden;

    const tick = () => {
      if (!canAnimate()) {
        rafId = null;
        return;
      }
      currX += (targetX - currX) * 0.085;
      currY += (targetY - currY) * 0.085;
      currGx += (targetGx - currGx) * 0.1;
      currGy += (targetGy - currGy) * 0.1;
      currProx += (targetProx - currProx) * 0.11;

      backdropEl.style.transform = `translate3d(${currX.toFixed(2)}px, ${currY.toFixed(2)}px, 0) scale(1.035)`;
      heroEl.style.setProperty("--hero-gx", `${currGx.toFixed(1)}%`);
      heroEl.style.setProperty("--hero-gy", `${currGy.toFixed(1)}%`);
      heroEl.style.setProperty("--star-prox", currProx.toFixed(3));

      if (
        Math.abs(targetX - currX) > 0.08 ||
        Math.abs(targetY - currY) > 0.08 ||
        Math.abs(targetGx - currGx) > 0.15 ||
        Math.abs(targetProx - currProx) > 0.012
      ) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const onPointerMove = (e: globalThis.PointerEvent) => {
      if (e.pointerType === "touch" || !canAnimate()) return;
      const rect = heroEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const u = (e.clientX - rect.left) / rect.width;
      const v = (e.clientY - rect.top) / rect.height;
      targetX = (u - 0.5) * -18;
      targetY = (v - 0.5) * -12;
      targetGx = Math.min(92, Math.max(8, u * 100));
      targetGy = Math.min(92, Math.max(8, v * 100));

      const distToStar = Math.hypot(u - 0.74, v - 0.47);
      targetProx = Math.max(0, Math.min(1, 1 - distToStar / 0.34));

      if (stage === "orbit" && targetProx > 0.3 && !gravityActive) {
        gravityActive = true;
        setGravityWell({
          active: true,
          x: 0.74,
          y: 0.48,
          strength: 0.55,
          radius: 260,
          accentColor: "#F97316",
        });
      } else if ((stage !== "orbit" || targetProx <= 0.18) && gravityActive) {
        gravityActive = false;
        setGravityWell(null);
      }

      if (rafId === null) rafId = window.requestAnimationFrame(tick);
    };

    const onPointerLeave = () => {
      if (gravityActive) {
        gravityActive = false;
        setGravityWell(null);
      }
      if (!canAnimate()) return;
      targetX = 0;
      targetY = 0;
      targetGx = 74;
      targetGy = 47;
      targetProx = 0;
      if (rafId === null) rafId = window.requestAnimationFrame(tick);
    };

    heroEl.addEventListener("pointermove", onPointerMove, { passive: true });
    heroEl.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (gravityActive) setGravityWell(null);
      heroEl.removeEventListener("pointermove", onPointerMove);
      heroEl.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [setGravityWell, stage]);

  const executeLiftoffSequence = useCallback(() => {
    clearChargeRaf();
    clearLiftoffTimers();
    isHoldingRef.current = false;
    chargeProgressRef.current = 1;
    setChargePct(100);
    setStage("liftoff");
    markLaunchedInSession();
    reportInteraction(3200);
    setStatusMessage("Main engine ignition — AKRITI-IV lifting off toward Nebula Genesis.");

    emitCosmicPulse({
      originX: 0.72,
      originY: 0.65,
      accentColor: "#F97316",
      kind: "supernova-pulse",
    });

    dispatchLaunchStreak({
      active: true,
      intensity: 1,
      phase: "liftoff",
      originX: 0.7,
      originY: 0.6,
    });

    const t1 = window.setTimeout(() => {
      setStage("orbit");
      setStarResonant(true);
      setPulseBurstKey((k) => k + 1);
      setStatusMessage("Nebula Genesis entered — AKRITI 4.0 orbital exploration active.");
      dispatchLaunchStreak({
        active: false,
        intensity: 0,
        phase: "settled",
      });
    }, shouldReduceMotion ? 120 : LIFTOFF_SEQUENCE_MS);

    liftoffTimersRef.current.push(t1);
  }, [clearChargeRaf, clearLiftoffTimers, emitCosmicPulse, markLaunchedInSession, reportInteraction, shouldReduceMotion]);

  const beginHoldCharge = useCallback(() => {
    if (stage === "liftoff" || stage === "orbit") return;

    // Reduced-motion accessibility: direct one-action ignition without hold duration
    if (shouldReduceMotion) {
      executeLiftoffSequence();
      return;
    }

    isHoldingRef.current = true;
    clearChargeRaf();
    setStage("charging");
    setStatusMessage("Charging main engines...");
    reportInteraction(2000);

    const startRatio = chargeProgressRef.current;
    holdStartRef.current = performance.now() - startRatio * HOLD_DURATION_MS;

    let lastStepSent = -1;

    const tickCharge = (now: number) => {
      if (!isHoldingRef.current) return;
      const elapsed = now - holdStartRef.current;
      const ratio = Math.max(0, Math.min(1, elapsed / HOLD_DURATION_MS));
      chargeProgressRef.current = ratio;
      const quantized = Math.round(ratio * 100);
      if (quantized !== lastStepSent) {
        lastStepSent = quantized;
        setChargePct(quantized);
        dispatchLaunchStreak({
          active: true,
          intensity: ratio,
          phase: "charging",
          originX: 0.68,
          originY: 0.7,
        });
      }

      if (ratio >= 1) {
        executeLiftoffSequence();
        return;
      }
      chargeRafRef.current = window.requestAnimationFrame(tickCharge);
    };

    chargeRafRef.current = window.requestAnimationFrame(tickCharge);
  }, [clearChargeRaf, executeLiftoffSequence, reportInteraction, shouldReduceMotion, stage]);

  const cancelHoldCharge = useCallback(() => {
    if (!isHoldingRef.current) return;
    isHoldingRef.current = false;
    clearChargeRaf();

    if (chargeProgressRef.current >= 1) return;

    setStage("pad");
    setStatusMessage("Ignition released early — engines returning to standby.");
    const startRatio = chargeProgressRef.current;
    const decayStart = performance.now();
    const decayDuration = 360;

    const tickDecay = (now: number) => {
      if (isHoldingRef.current) return;
      const t = Math.min(1, (now - decayStart) / decayDuration);
      const next = startRatio * (1 - t);
      chargeProgressRef.current = next;
      setChargePct(Math.round(next * 100));
      dispatchLaunchStreak({
        active: next > 0.03,
        intensity: next,
        phase: next > 0.03 ? "charging" : "idle",
      });
      if (t < 1) {
        chargeRafRef.current = window.requestAnimationFrame(tickDecay);
      } else {
        chargeProgressRef.current = 0;
        setChargePct(0);
        chargeRafRef.current = null;
      }
    };

    chargeRafRef.current = window.requestAnimationFrame(tickDecay);
  }, [clearChargeRaf]);

  // Global release safety listener so hold never gets stuck
  useEffect(() => {
    const onGlobalRelease = () => cancelHoldCharge();
    window.addEventListener("pointerup", onGlobalRelease);
    window.addEventListener("pointercancel", onGlobalRelease);
    window.addEventListener("blur", onGlobalRelease);
    return () => {
      clearChargeRaf();
      clearLiftoffTimers();
      window.removeEventListener("pointerup", onGlobalRelease);
      window.removeEventListener("pointercancel", onGlobalRelease);
      window.removeEventListener("blur", onGlobalRelease);
      dispatchLaunchStreak({ active: false, intensity: 0, phase: "idle" });
    };
  }, [cancelHoldCharge, clearChargeRaf, clearLiftoffTimers]);

  const handleReplayLaunch = useCallback(() => {
    clearChargeRaf();
    clearLiftoffTimers();
    isHoldingRef.current = false;
    chargeProgressRef.current = 0;
    try {
      window.sessionStorage.removeItem(MISSION_LAUNCH_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setChargePct(0);
    setStarResonant(false);
    setStage("pad");
    setStatusMessage("Launchpad re-armed — ready for Mission Genesis ignition.");
    dispatchLaunchStreak({ active: false, intensity: 0, phase: "idle" });
    window.scrollTo({ top: 0, behavior: shouldReduceMotion ? "auto" : "smooth" });
  }, [clearChargeRaf, clearLiftoffTimers, shouldReduceMotion]);

  // Allow external replay event trigger from command bar if dispatched
  useEffect(() => {
    window.addEventListener(REPLAY_LAUNCH_EVENT, handleReplayLaunch);
    return () => window.removeEventListener(REPLAY_LAUNCH_EVENT, handleReplayLaunch);
  }, [handleReplayLaunch]);

  const handleSkipLaunch = () => {
    clearChargeRaf();
    clearLiftoffTimers();
    isHoldingRef.current = false;
    chargeProgressRef.current = 1;
    setChargePct(100);
    setStage("orbit");
    markLaunchedInSession();
    setStatusMessage("Skipped launch — AKRITI 4.0 orbital exploration active.");
    dispatchLaunchStreak({ active: false, intensity: 0, phase: "settled" });
    emitCosmicPulse({
      originX: 0.72,
      originY: 0.48,
      accentColor: "#38BDF8",
      kind: "pulse",
    });
  };

  const handleHoldButtonPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    beginHoldCharge();
  };

  const handleHoldButtonKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== " " && e.key !== "Enter") return;
    if (e.repeat) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    beginHoldCharge();
  };

  const handleHoldButtonKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== " " && e.key !== "Enter") return;
    e.preventDefault();
    cancelHoldCharge();
  };

  const handleExploreWarp = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    emitCosmicPulse({
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#38BDF8",
      kind: "pulse",
    });
    navigateWithWarp("/events", {
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#38BDF8",
      secondaryColor: "#A855F7",
    });
  };

  const handleTriggerStarPulse = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    reportInteraction(1600);
    setStarResonant((prev) => !prev);
    setPulseBurstKey((prev) => prev + 1);
    emitCosmicPulse({
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#F97316",
      kind: "burst",
    });
  };

  const visualPhase: LaunchVisualPhase =
    stage === "charging"
      ? "charging"
      : stage === "liftoff"
        ? "liftoff"
        : stage === "orbit"
          ? "orbit"
          : "pad";

  const isPreOrLaunching = stage !== "orbit";
  const ringCircumference = 2 * Math.PI * 22;
  const ringOffset = ringCircumference * (1 - chargePct / 100);

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-labelledby="editorial-hero-title"
      data-mission-stage={stage}
      className="section-anchor relative z-10 flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden bg-[#05070E]/68"
    >
      {/* Screen-reader live mission state updates */}
      <span className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </span>

      {/* ========== BACKGROUND ENVIRONMENT LAYER (Transitions smoothly Pad Night -> Deep Nebula) ========== */}
      <motion.div
        aria-hidden="true"
        style={
          shouldReduceMotion ? undefined : { scale: bgScale, opacity: bgOpacity }
        }
        className="pointer-events-none absolute inset-0 -z-10 select-none overflow-hidden"
      >
        {/* Orbital Nebula Artwork fades dynamically into full richness as spacecraft pierces atmosphere */}
        <div
          ref={backdropParallaxRef}
          className="relative h-full w-full transition-opacity duration-1000 will-change-transform motion-reduce:transform-none"
          style={{
            opacity: stage === "orbit" ? 1 : stage === "liftoff" ? 0.72 : 0.14,
          }}
        >
          <Image
            src="/images/nebula-genesis-hero.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className={`object-cover transition-opacity duration-1000 ${
              starResonant
                ? "opacity-40 md:opacity-95"
                : "opacity-30 md:opacity-86"
            } object-[70%_36%] md:object-[68%_47%]`}
          />
        </div>

        {/* Pre-Launch Deep Atmospheric Sky Gradient + Engine Horizon Warmth */}
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            opacity: stage === "orbit" ? 0 : 1,
            background: `radial-gradient(ellipse 90% 65% at 72% 84%, rgba(249,115,22,${(0.08 + (chargePct / 100) * 0.28).toFixed(2)}), rgba(56,189,248,0.12) 45%, rgba(5,7,14,0.92) 82%)`,
          }}
        />

        {/* Editorial Contrast Scrim */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#05070E] via-[#05070E]/82 to-[#05070E]/20 md:via-[#05070E]/84" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#05070E]/68 via-transparent to-[#05070E]" />

        {/* Dynamic Pointer Illumination Field */}
        <div
          className="hidden lg:block absolute inset-0 transition-opacity duration-500"
          style={{
            background: `radial-gradient(660px circle at var(--hero-gx, 74%) var(--hero-gy, 47%), ${
              starResonant || stage === "liftoff"
                ? "rgba(251, 146, 60, 0.2)"
                : "rgba(56, 189, 248, 0.14)"
            }, rgba(168, 85, 247, 0.08) 42%, transparent 74%)`,
          }}
        />
      </motion.div>

      {/* ========== MOBILE VISUAL WINDOW (< md): Launchpad Rocket -> Orbit Star ========== */}
      <div className="md:hidden relative mx-4 mt-3 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#060914]">
        <div className="relative flex h-60 w-full items-center justify-center overflow-hidden">
          {stage === "orbit" ? (
            <>
              <Image
                src="/images/nebula-genesis-hero.jpg"
                alt={`${SITE_INFO.name} — ${SITE_INFO.theme} newborn star artwork`}
                fill
                priority
                sizes="100vw"
                className="object-cover object-[66%_45%] opacity-85"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070E] via-[#05070E]/20 to-transparent" />
              <div className="relative z-10 flex w-full items-center justify-between px-4">
                <div className="h-36 w-32 opacity-90">
                  <SpacecraftLaunchVisual
                    phase="orbit"
                    charge={1}
                    shouldReduceMotion={shouldReduceMotion}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleTriggerStarPulse}
                  aria-pressed={starResonant}
                  aria-label="Pulse newborn star core inside Hero nebula"
                  className="focus-ring-nebula relative flex h-24 w-24 -translate-x-2 items-center justify-center rounded-full cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="animate-star-breathe h-4 w-4 rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle, #FFFFFF 0%, #FFFBEB 40%, #FDBA74 82%)",
                      boxShadow: starResonant
                        ? "0 0 26px 8px rgba(249,115,22,0.8), 0 0 60px 18px rgba(168,85,247,0.45)"
                        : "0 0 18px 5px rgba(251,146,60,0.6), 0 0 42px 12px rgba(56,189,248,0.35)",
                    }}
                  />
                </button>
              </div>
            </>
          ) : (
            <motion.div
              animate={
                stage === "liftoff" && !shouldReduceMotion
                  ? { y: -230, scale: 0.72, opacity: 0.1 }
                  : { y: 0, scale: 1, opacity: 1 }
              }
              transition={{ duration: 1.8, ease: COSMIC_EASE }}
              className="h-56 w-52"
            >
              <SpacecraftLaunchVisual
                phase={visualPhase}
                charge={chargePct / 100}
                shouldReduceMotion={shouldReduceMotion}
                astronautSpotted={astronautSpotted}
                onSpotAstronaut={() => setAstronautSpotted(true)}
              />
            </motion.div>
          )}
        </div>
      </div>

      {/* ========== MAIN GRID STAGE (Left Mission Narrative | Right Spacecraft & Nebula) ========== */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: contentY }}
        className="relative z-20 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 pt-5 pb-6 sm:px-6 sm:pt-10 md:grid-cols-12 lg:gap-10 lg:px-8 lg:pt-12"
      >
        {/* Left Stage: Command Narrative & Primary Interactive Control */}
        <div className="space-y-5 md:col-span-7 lg:col-span-6 sm:space-y-7">
          {/* Phase Pill Badge */}
          <div className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/[0.14] bg-[#080C18]/85 px-3.5 py-1.5 backdrop-blur-md sm:px-4">
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                stage === "charging" || stage === "liftoff"
                  ? "bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]"
                  : "bg-[#F97316]"
              }`}
              aria-hidden="true"
            />
            <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#D2DAE8] sm:text-[11px] sm:tracking-[0.22em]">
              {stage === "orbit"
                ? `${SITE_INFO.institution} · Technical Festival · Edition IV`
                : stage === "liftoff"
                  ? "Mission Genesis · Liftoff Trajectory"
                  : stage === "charging"
                    ? `Mission Genesis · Ignition ${chargePct}%`
                    : `${SITE_INFO.institution} · Mission Genesis Launchpad`}
            </span>
          </div>

          {/* Monumental Title Block */}
          <div className="space-y-3 sm:space-y-4">
            <h1
              id="editorial-hero-title"
              className="font-display text-[3.1rem] font-bold tracking-[-0.04em] leading-[0.92] text-[#F5F6FA] sm:text-7xl lg:text-[5.75rem]"
            >
              AKRITI{" "}
              <span className="text-gradient-nebula font-medium tracking-[-0.02em]">
                4.0
              </span>
            </h1>

            <div className="flex items-center gap-4">
              <span
                className="h-px w-10 bg-gradient-to-r from-[#F97316] via-[#A855F7] to-[#38BDF8]"
                aria-hidden="true"
              />
              <p className="font-display text-base font-medium uppercase tracking-[0.26em] text-[#DDD6FE] sm:text-xl lg:text-2xl">
                {stage === "orbit"
                  ? SITE_INFO.theme
                  : "MISSION GENESIS — IGNITE THE UNIVERSE"}
              </p>
            </div>
          </div>

          <p className="max-w-xl text-base leading-relaxed text-[#B4C0D3] sm:text-lg">
            {stage === "orbit"
              ? SITE_INFO.subtitle
              : "Fire the AKRITI-IV thrusters to break atmosphere and enter Nebula Genesis, the technical festival of ICT MARJ."}
          </p>

          {/* Primary Interactive Action Row */}
          {isPreOrLaunching ? (
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (shouldReduceMotion) executeLiftoffSequence();
                }}
                onPointerDown={handleHoldButtonPointerDown}
                onPointerUp={cancelHoldCharge}
                onPointerCancel={cancelHoldCharge}
                onPointerLeave={cancelHoldCharge}
                onKeyDown={handleHoldButtonKeyDown}
                onKeyUp={handleHoldButtonKeyUp}
                disabled={stage === "liftoff"}
                aria-label={
                  shouldReduceMotion
                    ? "Ignite Mission and enter Nebula Genesis"
                    : `Hold to ignite AKRITI-IV spacecraft (${chargePct}% charged)`
                }
                style={{ touchAction: "none" }}
                className={`focus-ring-nebula group relative inline-flex min-h-14 select-none items-center gap-3.5 overflow-hidden rounded-full border px-6 py-3 text-sm font-semibold tracking-wider uppercase transition-all cursor-pointer ${
                  stage === "liftoff"
                    ? "border-[#F97316] bg-[#F97316]/25 text-white shadow-[0_0_42px_rgba(249,115,22,0.55)]"
                    : stage === "charging"
                      ? "border-[#38BDF8] bg-[#0B1224] text-white shadow-[0_0_36px_rgba(56,189,248,0.45)]"
                      : "border-white/25 bg-[#090F20]/90 text-[#F5F6FA] shadow-[0_0_28px_rgba(56,189,248,0.2)] hover:border-[#38BDF8]/75 hover:bg-[#0D1630]"
                }`}
              >
                {/* Live Progressive Charge Fill Bar Behind Text */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 bg-gradient-to-r from-[#38BDF8]/35 via-[#A855F7]/35 to-[#F97316]/45 transition-[width] duration-75"
                  style={{ width: `${chargePct}%` }}
                />

                {/* Circular SVG Charge Ring */}
                <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center">
                  <svg viewBox="0 0 52 52" className="h-8 w-8 -rotate-90" aria-hidden="true">
                    <circle
                      cx="26"
                      cy="26"
                      r="22"
                      fill="none"
                      stroke="rgba(255,255,255,0.14)"
                      strokeWidth="2.5"
                    />
                    <circle
                      cx="26"
                      cy="26"
                      r="22"
                      fill="none"
                      stroke={stage === "charging" || stage === "liftoff" ? "#F97316" : "#38BDF8"}
                      strokeWidth="3"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <Flame
                    className={`absolute h-3.5 w-3.5 transition-colors ${
                      stage === "charging" || stage === "liftoff"
                        ? "text-[#F97316]"
                        : "text-[#38BDF8]"
                    }`}
                    aria-hidden="true"
                  />
                </span>

                <span className="relative z-10 font-display tracking-[0.1em]">
                  {stage === "liftoff"
                    ? "Igniting Thrust..."
                    : stage === "charging"
                      ? `Charging · ${chargePct}%`
                      : shouldReduceMotion
                        ? "Ignite Mission"
                        : "Hold to Ignite"}
                </span>
              </button>

              {stage !== "liftoff" && (
                <button
                  type="button"
                  onClick={handleSkipLaunch}
                  className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full border border-white/12 bg-[#070B16]/75 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-[#94A3B8] transition-colors hover:border-white/30 hover:text-white cursor-pointer"
                >
                  <span>Skip Launch</span>
                  <FastForward className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/events"
                onClick={handleExploreWarp}
                className="focus-ring-nebula group relative inline-flex min-h-12 w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-gradient-to-r from-[#F5F6FA] via-[#E0F2FE] to-[#F5F6FA] px-8 py-3.5 text-sm font-semibold text-[#05070E] shadow-[0_0_32px_rgba(56,189,248,0.28)] transition-all duration-300 hover:shadow-[0_0_46px_rgba(168,85,247,0.48)] sm:w-auto"
              >
                <span>Explore Events</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>

              <Link
                href="#home-events"
                className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-[#080C18]/75 px-5 py-2.5 text-sm font-medium text-[#CBD5E1] transition-colors hover:border-[#38BDF8]/50 hover:text-white"
              >
                <span>Browse Worlds</span>
              </Link>
            </div>
          )}
        </div>

        {/* Right Stage (Desktop & Tablet >= md): Docked Launch Platform -> Ascending Vessel -> Orbiting Nebula Star */}
        <div className="hidden md:flex md:col-span-5 lg:col-span-6 relative h-[360px] lg:h-[440px] items-center justify-center">
          {stage === "orbit" ? (
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: COSMIC_EASE }}
              className="relative flex h-full w-full items-center justify-center"
            >
              {/* Newborn Star Atmospheric Wave + Mote Halo flanking cruising AKRITI-IV */}
              <div
                aria-hidden="true"
                className="animate-star-wave-a pointer-events-none absolute inset-6 rounded-full mix-blend-screen"
                style={{
                  background:
                    "radial-gradient(ellipse 74% 62% at 58% 48%, transparent 22%, rgba(249,115,22,0.16) 40%, rgba(168,85,247,0.1) 54%, transparent 68%)",
                  filter: "blur(14px)",
                }}
              />
              {pulseBurstKey > 0 && !shouldReduceMotion && (
                <span
                  key={pulseBurstKey}
                  aria-hidden="true"
                  className="animate-star-pulse-burst pointer-events-none absolute inset-8 rounded-full mix-blend-screen"
                  style={{
                    background:
                      "radial-gradient(circle, transparent 26%, rgba(254,243,199,0.42) 44%, rgba(56,189,248,0.22) 58%, transparent 72%)",
                    filter: "blur(10px)",
                  }}
                />
              )}

              {/* Subtle Orbital Ember Motes */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 motion-reduce:hidden"
              >
                {ORBIT_STAR_MOTES.map((mote) => (
                  <span
                    key={mote.id}
                    className="animate-star-stream-a absolute rounded-full"
                    style={{
                      left: `${mote.leftPct}%`,
                      top: `${mote.topPct}%`,
                      width: `${mote.sizePx}px`,
                      height: `${mote.sizePx}px`,
                      backgroundColor: mote.color,
                      boxShadow: `0 0 ${mote.sizePx * 4}px ${mote.color}`,
                      animationDuration: `${mote.durationSec}s`,
                      animationDelay: `${mote.delaySec}s`,
                    }}
                  />
                ))}
              </div>

              {/* Interactive Newborn Star Photosphere */}
              <button
                type="button"
                onClick={handleTriggerStarPulse}
                aria-pressed={starResonant}
                aria-label="Pulse newborn star core inside Hero nebula"
                className="focus-ring-nebula group relative z-20 ml-6 flex h-44 w-44 items-center justify-center rounded-full cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute h-px w-64 rounded-full transition-all duration-700 ${
                    starResonant ? "opacity-90 scale-x-110" : "opacity-55 group-hover:opacity-85"
                  }`}
                  style={{
                    background:
                      "linear-gradient(90deg, transparent 0%, rgba(56,189,248,0.45) 28%, rgba(255,251,235,0.92) 50%, rgba(251,146,60,0.48) 72%, transparent 100%)",
                    filter: "blur(0.6px)",
                  }}
                />
                <span
                  aria-hidden="true"
                  className="animate-star-breathe pointer-events-none relative h-4 w-4 rounded-full transition-transform duration-500 group-hover:scale-125"
                  style={{
                    background:
                      "radial-gradient(circle, #FFFFFF 0%, #FFFBEB 38%, #FDBA74 78%, rgba(249,115,22,0.4) 100%)",
                    boxShadow: starResonant
                      ? "0 0 28px 8px rgba(255,247,237,0.85), 0 0 64px 20px rgba(249,115,22,0.62), 0 0 120px 36px rgba(168,85,247,0.42)"
                      : "0 0 20px 5px rgba(255,247,237,0.72), 0 0 46px 14px rgba(251,146,60,0.46), 0 0 92px 28px rgba(56,189,248,0.28)",
                  }}
                />
              </button>

              {/* Cruising AKRITI-IV Orbital Silhouette Gliding Flanking the Newborn Star */}
              <div className="pointer-events-none absolute left-4 top-8 h-52 w-44 lg:left-8 lg:top-6 lg:h-64 lg:w-52 opacity-90">
                <SpacecraftLaunchVisual
                  phase="orbit"
                  charge={1}
                  shouldReduceMotion={shouldReduceMotion}
                />
              </div>
            </motion.div>
          ) : (
            <motion.div
              animate={
                stage === "liftoff" && !shouldReduceMotion
                  ? { y: -420, scale: 0.78, opacity: 0.1 }
                  : { y: 0, scale: 1, opacity: 1 }
              }
              transition={
                stage === "liftoff"
                  ? { duration: 1.9, ease: COSMIC_EASE }
                  : { duration: 0.5, ease: COSMIC_EASE }
              }
              className="h-[340px] w-[280px] lg:h-[420px] lg:w-[340px]"
            >
              <SpacecraftLaunchVisual
                phase={visualPhase}
                charge={chargePct / 100}
                shouldReduceMotion={shouldReduceMotion}
                astronautSpotted={astronautSpotted}
                onSpotAstronaut={() => setAstronautSpotted(true)}
              />
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* ========== INTEGRATED INSTITUTIONAL LEDGER & REPLAY LAUNCH ========== */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 pb-7 sm:px-6 sm:pb-9 lg:px-8">
        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-[#38BDF8]/35 via-white/[0.12] to-transparent"
        />

        <div className="flex flex-col gap-4 pt-5 lg:flex-row lg:items-center lg:justify-between">
          <dl className="grid grid-cols-2 gap-y-4 gap-x-6 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-white/[0.08]">
            <div className="sm:pr-8">
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7E8FA6]">
                Institution
              </dt>
              <dd className="mt-1 flex items-center gap-2 text-sm font-medium text-[#F5F6FA]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[#F97316]/80"
                />
                <span>{SITE_INFO.institution}</span>
              </dd>
            </div>
            <div className="sm:px-8">
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7E8FA6]">
                Theme
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#DDD6FE]">
                {SITE_INFO.theme}
              </dd>
            </div>
            <div className="sm:px-8">
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7E8FA6]">
                Schedule
              </dt>
              <dd className="mt-1 font-mono text-xs text-[#E2E8F0] sm:text-sm">
                {SITE_INFO.datesLabel}
              </dd>
            </div>
            <div className="sm:pl-8">
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7E8FA6]">
                Line-Up
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#38BDF8]">
                8 Confirmed Events
              </dd>
            </div>
          </dl>

          <div className="flex items-center justify-end gap-4 pt-1 lg:pt-0">
            {astronautSpotted && (
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#38BDF8]">
                EVA Logged
              </span>
            )}
            {stage === "orbit" && (
              <button
                type="button"
                onClick={handleReplayLaunch}
                className="focus-ring-nebula inline-flex min-h-11 items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#7E8FA6]/85 transition-colors hover:text-[#E2E8F0] cursor-pointer"
              >
                <RotateCcw className="h-3 w-3 opacity-80" aria-hidden="true" />
                <span>Replay Launch</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
