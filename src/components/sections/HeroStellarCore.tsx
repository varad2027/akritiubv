"use client";

import { useEffect, useRef, useState } from "react";
import { motion, type MotionValue, useTransform } from "framer-motion";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import {
  COSMIC_EASE,
  INTRO_COMPLETE_EVENT,
  stellarPulseAnimate,
  stellarPulseTransition,
} from "@/lib/motion";
import { SITE_INFO } from "@/lib/navigation";

interface HeroStellarCoreProps {
  scrollYProgress: MotionValue<number>;
}

const VOLUMETRIC_RAYS = Array.from({ length: 16 }, (_, idx) => {
  const angle = idx * 22.5;
  const isMajor = idx % 2 === 0;
  return { angle, isMajor };
});

/**
 * Multi-plane interactive newborn Supernova remnant positioned at the Hero focal stage.
 * - Plane 1: Atmospheric plasma corona & multi-hue glow halo
 * - Plane 2: Volumetric counter-rotating energy ray burst & graduated orbital astrolabe rings
 * - Plane 3: Tilted elliptical plasma orbits carrying luminous satellite bodies
 * - Plane 4: Irregular expanding shock waves + pointer-disturbed core & Intro handoff surge
 * Strictly GPU-composited (`transform`/`opacity`) with zero per-frame React state updates.
 */
export function HeroStellarCore({ scrollYProgress }: HeroStellarCoreProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [coreSurgeId, setCoreSurgeId] = useState(0);
  const { emitCosmicPulse, recordSecretDiscovery, setGravityWell, reportInteraction } =
    useUniverse();

  const scrollScale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);
  const scrollYShift = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const scrollRotate = useTransform(scrollYProgress, [0, 1], [0, 26]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia("(pointer: fine)");

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId: number | null = null;

    const canTrack = () =>
      !motionQuery.matches &&
      finePointerQuery.matches &&
      window.innerWidth >= 1024 &&
      !document.hidden;

    const tick = () => {
      if (!canTrack()) {
        rafId = null;
        return;
      }
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      stage.style.setProperty("--hs-px", `${currentX.toFixed(2)}px`);
      stage.style.setProperty("--hs-py", `${currentY.toFixed(2)}px`);
      if (Math.abs(targetX - currentX) > 0.04 || Math.abs(targetY - currentY) > 0.04) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || !canTrack()) return;
      const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
      targetX = nx * 24;
      targetY = ny * 18;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleIntroSettling = () => {
      if (!motionQuery.matches) {
        setCoreSurgeId((n) => n + 1);
      }
    };

    const handleReset = () => {
      if (!canTrack()) {
        stage.style.setProperty("--hs-px", "0px");
        stage.style.setProperty("--hs-py", "0px");
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener(INTRO_COMPLETE_EVENT, handleIntroSettling);
    window.addEventListener("resize", handleReset, { passive: true });
    motionQuery.addEventListener("change", handleReset);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener(INTRO_COMPLETE_EVENT, handleIntroSettling);
      window.removeEventListener("resize", handleReset);
      motionQuery.removeEventListener("change", handleReset);
    };
  }, []);

  const activateCoreWell = (e: React.SyntheticEvent<HTMLButtonElement>, strength: number) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setGravityWell({
      active: true,
      x: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      y: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      strength,
      radius: 300,
      accentColor: "#F97316",
    });
  };

  const triggerCoreDisturbance = (
    e?: React.MouseEvent<HTMLButtonElement> | React.FocusEvent<HTMLButtonElement>,
    unlock = false,
  ) => {
    setCoreSurgeId((n) => n + 1);
    if (!e) return;
    activateCoreWell(e, unlock ? 1.3 : 0.85);
    if (unlock) {
      const rect = e.currentTarget.getBoundingClientRect();
      reportInteraction(2800);
      emitCosmicPulse({
        originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
        originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
        accentColor: "#F97316",
        kind: "supernova-pulse",
      });
      recordSecretDiscovery(
        "gravity-resonance",
        "Gravitational Singularity",
        "Primary stellar core bent surrounding starlight pathways.",
        "#F97316",
      );
    }
  };

  return (
    <motion.div
      ref={stageRef}
      style={{ scale: scrollScale, y: scrollYShift }}
      className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-end overflow-hidden"
    >
      <motion.div
        style={{ rotate: scrollRotate }}
        className="relative -mt-6 mr-[-26%] flex h-[24rem] w-[24rem] items-center justify-center opacity-40 will-change-transform sm:mt-20 sm:mr-[-18%] sm:h-[30rem] sm:w-[30rem] sm:opacity-45 md:mt-28 md:mr-[-14%] lg:mt-4 lg:mr-[4%] lg:h-[44rem] lg:w-[44rem] lg:opacity-100"
      >
        {/* Decorative Multi-Plane Stellar Core Visuals */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          {/* Plane 1: Atmospheric Multi-Stop Supernova Remnant Halo */}
          <motion.div
            animate={stellarPulseAnimate}
            transition={stellarPulseTransition}
            className="absolute inset-0 rounded-full will-change-transform motion-reduce:animate-none"
            style={{
              transform:
                "translate3d(calc(var(--hs-px, 0px) * -0.45), calc(var(--hs-py, 0px) * -0.45), 0)",
              background:
                "radial-gradient(circle, rgba(255,247,237,0.34) 0%, rgba(249,115,22,0.28) 18%, rgba(168,85,247,0.2) 38%, rgba(56,189,248,0.1) 56%, transparent 74%)",
            }}
          />

          {/* Irregular Expanding Corona Waves */}
          <span
            className="animate-corona-wave-a motion-reduce:hidden pointer-events-none absolute h-48 w-48 rounded-full border border-orange-300/45 sm:h-64 sm:w-64"
            style={{
              boxShadow: "0 0 28px rgba(249,115,22,0.28), inset 0 0 22px rgba(56,189,248,0.2)",
            }}
          />
          <span
            className="animate-corona-wave-b motion-reduce:hidden pointer-events-none absolute h-48 w-48 rounded-full border border-sky-300/40 sm:h-64 sm:w-64"
            style={{
              boxShadow: "0 0 26px rgba(56,189,248,0.24)",
            }}
          />

          {/* Surge Wave Fired on Intro Handoff or Core Disturbance */}
          {coreSurgeId > 0 && (
            <motion.span
              key={`core-surge-${coreSurgeId}`}
              initial={{ scale: 0.35, opacity: 0.92 }}
              animate={{ scale: 1.75, opacity: 0 }}
              transition={{ duration: 0.95, ease: COSMIC_EASE }}
              className="motion-reduce:hidden pointer-events-none absolute h-56 w-56 rounded-full border-2 border-cyan-300/80 shadow-[0_0_48px_rgba(56,189,248,0.55)]"
            />
          )}

          {/* Plane 2 & 3: Counter-Rotating Volumetric Rays, Plasma Rings & Orbiting Satellites */}
          <div
            className="relative h-full w-full will-change-transform"
            style={{
              transform:
                "translate3d(calc(var(--hs-px, 0px) * 0.55), calc(var(--hs-py, 0px) * 0.55), 0)",
            }}
          >
          <svg viewBox="0 0 420 420" fill="none" className="h-full w-full">
            <defs>
              <radialGradient id="hero-remnant-core" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="20%" stopColor="#FFF7ED" stopOpacity="0.95" />
                <stop offset="46%" stopColor="#F97316" stopOpacity="0.65" />
                <stop offset="76%" stopColor="#A855F7" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#05070E" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Outer Ecliptic Telemetry Ring (Clockwise Slow) */}
            <g className="animate-orbital-spin">
              <circle
                cx="210"
                cy="210"
                r="186"
                stroke="rgba(148, 163, 184, 0.22)"
                strokeWidth="1"
                strokeDasharray="12 8 3 8"
              />
              <circle cx="210" cy="24" r="3.5" fill="#38BDF8" />
              <circle cx="396" cy="210" r="2.8" fill="#E879F9" />
              <circle cx="24" cy="210" r="2.8" fill="#A855F7" />
            </g>

            {/* Volumetric Rotating Ray Burst */}
            <g className="animate-orbital-spin-reverse opacity-75">
              {VOLUMETRIC_RAYS.map((ray, i) => {
                const rad = (ray.angle * Math.PI) / 180;
                const rInner = ray.isMajor ? 28 : 42;
                const rOuter = ray.isMajor ? 168 : 126;
                return (
                  <line
                    key={i}
                    x1={210 + Math.cos(rad) * rInner}
                    y1={210 + Math.sin(rad) * rInner}
                    x2={210 + Math.cos(rad) * rOuter}
                    y2={210 + Math.sin(rad) * rOuter}
                    stroke={
                      ray.isMajor
                        ? i % 4 === 0
                          ? "#F97316"
                          : "#38BDF8"
                        : "#A855F7"
                    }
                    strokeOpacity={ray.isMajor ? 0.36 : 0.22}
                    strokeWidth={ray.isMajor ? "1.3" : "0.8"}
                    strokeLinecap="round"
                  />
                );
              })}
            </g>

            {/* Tilted Elliptical Plasma Ring A + Satellite */}
            <g transform="rotate(-22 210 210)">
              <ellipse
                cx="210"
                cy="210"
                rx="154"
                ry="76"
                stroke="rgba(56, 189, 248, 0.4)"
                strokeWidth="1.2"
                strokeDasharray="18 10"
                className="animate-filament-flow"
              />
              <circle cx="364" cy="210" r="4" fill="#E0F2FE" />
            </g>

            {/* Tilted Elliptical Plasma Ring B + Satellite */}
            <g transform="rotate(18 210 210)">
              <ellipse
                cx="210"
                cy="210"
                rx="132"
                ry="62"
                stroke="rgba(168, 85, 247, 0.45)"
                strokeWidth="1.2"
                strokeDasharray="10 8"
                className="animate-filament-flow"
              />
              <circle cx="78" cy="210" r="3.6" fill="#E879F9" />
            </g>

            {/* Inner Turbulent Corona Ring */}
            <g className="animate-orbital-spin" style={{ animationDuration: "28s" }}>
              <circle
                cx="210"
                cy="210"
                r="82"
                stroke="rgba(249, 115, 22, 0.55)"
                strokeWidth="1.4"
                strokeDasharray="22 8 6 8"
              />
              <circle cx="210" cy="128" r="3.2" fill="#FFF7ED" />
            </g>

            {/* Plane 4: Bright Newborn Star Singularity Core */}
            <circle cx="210" cy="210" r="54" fill="url(#hero-remnant-core)" />
            <path
              d="M 210 170 L 216 204 L 250 210 L 216 216 L 210 250 L 204 216 L 170 210 L 204 204 Z"
              fill="#FFF7ED"
              opacity="0.92"
            />
            <circle cx="210" cy="210" r="10" fill="#FFFFFF" />
          </svg>
        </div>

        {/* Floating Asymmetric Orbital Coordinate Readouts (Desktop XL only so text never crowds) */}
        <div
          className="hidden will-change-transform xl:flex xl:flex-col xl:gap-1 xl:rounded-md xl:border xl:border-white/10 xl:bg-[#05070E]/75 xl:px-3 xl:py-1.5 xl:backdrop-blur-md xl:absolute xl:right-8 xl:top-20"
          style={{
            transform:
              "translate3d(calc(var(--hs-px, 0px) * 0.9), calc(var(--hs-py, 0px) * 0.9), 0)",
          }}
        >
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[var(--accent-blue)]">
            {SITE_INFO.creativeDirection} {"//"} ACTIVE
          </span>
          <span className="font-mono text-[10px] text-[var(--text-secondary)]">
            {SITE_INFO.name} {"//"} SECTOR 01
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setCoreSurgeId((n) => n + 1);
            reportInteraction(2200);
            emitCosmicPulse({
              originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
              originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
              accentColor: "#F97316",
              kind: "flare",
            });
            recordSecretDiscovery(
              "stellar-birth-chronometer",
              "Stellar Birth Epoch",
              "ACT I Genesis Epoch beacon synchronized with Sector 01.",
              "#F97316",
            );
          }}
          aria-label="Inspect Genesis Epoch Beacon"
          className="focus-ring-nebula pointer-events-auto hidden min-h-11 items-center gap-2 rounded-md border border-white/10 bg-[#05070E]/78 px-3 py-1.5 backdrop-blur-md transition-colors hover:border-[var(--accent-orange)]/65 hover:text-white xl:flex xl:absolute xl:bottom-20 xl:left-6"
          style={{
            transform:
              "translate3d(calc(var(--hs-px, 0px) * 1.15), calc(var(--hs-py, 0px) * 1.15), 0)",
          }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-orange)] motion-safe:animate-pulse" />
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-primary)]">
            {SITE_INFO.institution} {"//"} {SITE_INFO.datesLabel}
          </span>
        </button>
        </div>

        {/* Accessible Interactive Stellar Core Hotspot */}
        <button
          type="button"
          onMouseEnter={(e) => triggerCoreDisturbance(e, false)}
          onFocus={(e) => triggerCoreDisturbance(e, false)}
          onMouseLeave={() => setGravityWell(null)}
          onBlur={() => setGravityWell(null)}
          onClick={(e) => triggerCoreDisturbance(e, true)}
          aria-label="Ignite Supernova core ripple"
          className="focus-ring-nebula pointer-events-auto relative z-10 h-32 w-32 cursor-pointer rounded-full bg-transparent lg:h-36 lg:w-36"
        />
      </motion.div>
    </motion.div>
  );
}
