"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { LivingCelestialField } from "@/components/home-editorial/LivingCelestialField";
import {
  StellarFormationVisual,
  type StellarFeaturePart,
  type StellarStagePhase,
} from "@/components/home-editorial/StellarFormationVisual";
import { useMissionGate } from "@/components/launch-gate/MissionGateContext";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { useSafeReducedMotion } from "@/components/motion/CosmicReveal";
import { COSMIC_EASE } from "@/lib/motion";
import { CONFIRMED_EVENTS } from "@/data/events";
import { SITE_INFO } from "@/lib/navigation";

const STELLAR_CHAPTERS: readonly {
  id: StellarStagePhase;
  code: string;
  label: string;
  statement: string;
}[] = [
  {
    id: "void",
    code: "01",
    label: "Void",
    statement: "Deep interstellar space holding sparse hydrogen, helium, and cold cosmic dust.",
  },
  {
    id: "nursery",
    code: "02",
    label: "Nursery",
    statement: "Gigantic molecular clouds gather cool dense pockets where stars begin.",
  },
  {
    id: "collapse",
    code: "03",
    label: "Collapse",
    statement: "Gravity draws gas inward; the contracting cloud spins faster and warms.",
  },
  {
    id: "protostar",
    code: "04",
    label: "Protostar",
    statement: "An equatorial accretion disk feeds the warm protostar while magnetic bipolar jets stream outward.",
  },
  {
    id: "fusion",
    code: "05",
    label: "Fusion",
    statement: "Core hydrogen fusion ignites steadily, bathing the surrounding cloud in white-gold light.",
  },
  {
    id: "star",
    code: "06",
    label: "AKRITI 4.0",
    statement: "A newborn main-sequence star shines in equilibrium — illuminating the entire AKRITI universe.",
  },
];

const FEATURE_NOTES: Record<StellarFeaturePart, string> = {
  cloud: "Molecular Cloud: Dense regions of cold molecular hydrogen and cosmic dust where gravity initiates star birth.",
  disk: "Accretion Disk / Orbital Plane: Infalling gas flattens into a rotating disk that feeds matter inward and shapes future orbits.",
  jets: "Bipolar Jets: Twin collimated streams channeled along the protostar's magnetic poles during active accretion.",
  core: "Hydrogen Fusion Core: Extreme heat and pressure sustain proton-proton nuclear fusion, giving a main-sequence star steady energy.",
  prominence: "Solar Prominences: Luminous loops of ionized plasma anchored by evolving stellar magnetic fields.",
};

/**
 * Newborn Star Hero (`#hero`) — Chapter 06 (`From Dust to Starlight`).
 * Anchors the entire website around the living newly formed AKRITI 4.0 star while letting visitors
 * step interactively through all 6 chapters of stellar formation (Void -> Nursery -> Collapse ->
 * Protostar -> Nuclear Fusion -> Main-Sequence Star).
 */
export function EditorialHero() {
  const shouldReduceMotion = useSafeReducedMotion();
  const { replayLaunch } = useMissionGate();
  const { emitCosmicPulse, reportInteraction, setGravityWell } = useUniverse();
  const { navigateWithWarp } = usePageTransition();

  const heroRef = useRef<HTMLElement | null>(null);
  const backdropParallaxRef = useRef<HTMLDivElement | null>(null);

  const [activeChapterIdx, setActiveChapterIdx] = useState(5);
  const [activeFeature, setActiveFeature] = useState<StellarFeaturePart | null>(null);
  const currentChapter = STELLAR_CHAPTERS[activeChapterIdx] ?? STELLAR_CHAPTERS[5];

  const handleSelectChapter = (idx: number) => {
    setActiveChapterIdx(idx);
    setActiveFeature(null);
    const chosen = STELLAR_CHAPTERS[idx];
    reportInteraction(1200);
    emitCosmicPulse({
      originX: 0.72,
      originY: 0.48,
      accentColor:
        chosen.id === "protostar"
          ? "#FB923C"
          : chosen.id === "fusion" || chosen.id === "star"
            ? "#FDE68A"
            : "#A855F7",
      kind: chosen.id === "fusion" ? "flare" : "pulse",
    });
  };

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const bgScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  const bgOpacity = useTransform(scrollYProgress, [0, 0.85, 1], [1, 0.65, 0.25]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const stellarY = useTransform(scrollYProgress, [0, 1], [0, -56]);

  // Multi-layer pointer parallax & nebula proximity glow on desktop fine-pointer devices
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

      if (targetProx > 0.3 && !gravityActive) {
        gravityActive = true;
        setGravityWell({
          active: true,
          x: 0.74,
          y: 0.48,
          strength: 0.55,
          radius: 260,
          accentColor: "#F97316",
        });
      } else if (targetProx <= 0.18 && gravityActive) {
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
  }, [setGravityWell]);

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

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-labelledby="editorial-hero-title"
      className="section-anchor relative z-10 flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden bg-[#05070E]/52"
    >
      {/* Orbital Nebula Backdrop */}
      <motion.div
        aria-hidden="true"
        style={shouldReduceMotion ? undefined : { scale: bgScale, opacity: bgOpacity }}
        className="pointer-events-none absolute inset-0 -z-10 select-none overflow-hidden"
      >
        <div
          ref={backdropParallaxRef}
          className="relative h-full min-w-full w-full will-change-transform motion-reduce:transform-none"
        >
          <Image
            src="/images/nebula-genesis-hero.jpg"
            alt=""
            fill
            priority
            sizes="(min-width: 1px) 100vw, 100vw"
            className={`object-cover transition-opacity duration-1000 ${
              currentChapter.id === "fusion" || currentChapter.id === "star"
                ? "opacity-60 md:opacity-94"
                : currentChapter.id === "void"
                  ? "opacity-20 md:opacity-38"
                  : "opacity-44 md:opacity-82"
            } object-[72%_28%] md:object-[70%_47%]`}
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-r from-[#05070E] via-[#05070E]/78 to-[#05070E]/16 md:via-[#05070E]/82" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#05070E]/58 via-transparent to-[#05070E]" />

        <LivingCelestialField />

        <div
          className="hidden lg:block absolute inset-0 transition-opacity duration-500"
          style={{
            background: `radial-gradient(720px circle at var(--hero-gx, 74%) var(--hero-gy, 47%), ${
              currentChapter.id === "protostar"
                ? "rgba(251, 146, 60, 0.24)"
                : currentChapter.id === "fusion" || currentChapter.id === "star"
                  ? "rgba(253, 230, 138, 0.22)"
                  : "rgba(168, 85, 247, 0.18)"
            }, rgba(168, 85, 247, 0.08) 44%, transparent 76%)`,
          }}
        />
      </motion.div>

      {/* Mobile Newborn Star Showcase (< md): Balanced Compact Horizon */}
      <div className="md:hidden relative mx-auto mt-1 flex h-48 w-full max-w-[300px] items-center justify-center sm:h-52">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-full blur-2xl opacity-75"
          style={{
            background:
              "radial-gradient(circle, rgba(253,230,138,0.22) 0%, rgba(168,85,247,0.16) 46%, transparent 74%)",
          }}
        />
        <StellarFormationVisual
          phase={currentChapter.id}
          charge={1}
          shouldReduceMotion={shouldReduceMotion}
          className="relative z-10 h-48 w-48"
        />
      </div>

      {/* Desktop & Tablet Split Orbit Composition */}
      <motion.div
        style={shouldReduceMotion ? undefined : { y: contentY }}
        className="relative z-20 mx-auto my-auto grid w-full max-w-7xl grid-cols-1 items-center gap-5 px-4 pt-2 pb-4 sm:px-6 sm:pt-8 md:grid-cols-12 md:gap-8 lg:gap-10 lg:px-8 lg:pt-10"
      >
        <div className="space-y-3.5 md:col-span-7 lg:col-span-6 sm:space-y-6">
          <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/[0.14] bg-[#080C18]/85 px-3 py-1 backdrop-blur-md sm:px-4 sm:py-1.5">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F97316]" aria-hidden="true" />
            <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#D2DAE8] lg:text-[11px] lg:tracking-[0.2em]">
              {SITE_INFO.institution} {"·"} Technical Festival {"·"} {SITE_INFO.editionLabel}
            </span>
          </div>

          <div className="space-y-2 sm:space-y-4">
            <h1
              id="editorial-hero-title"
              className="font-display text-[2.65rem] font-bold tracking-[-0.04em] leading-[0.94] text-[#F5F6FA] sm:text-7xl lg:text-[5.75rem]"
            >
              AKRITI{" "}
              <span className="text-gradient-nebula font-medium tracking-[-0.02em]">
                4.0
              </span>
            </h1>

            <div className="flex items-center gap-3 sm:gap-4">
              <span
                className="h-px w-8 bg-gradient-to-r from-[#F97316] via-[#A855F7] to-[#38BDF8] sm:w-10"
                aria-hidden="true"
              />
              <p className="font-display text-sm font-medium uppercase tracking-[0.24em] text-[#DDD6FE] sm:text-xl lg:text-2xl">
                {SITE_INFO.theme}
              </p>
            </div>
          </div>

          <p className="max-w-xl text-sm leading-relaxed text-[#B4C0D3] sm:text-lg">
            {SITE_INFO.subtitle}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-0.5 sm:gap-4 sm:pt-1">
            <Link
              href="/events"
              onClick={handleExploreWarp}
              className="focus-ring-nebula group relative inline-flex min-h-11 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#F5F6FA] via-[#E0F2FE] to-[#F5F6FA] px-6 py-3 text-sm font-semibold text-[#05070E] shadow-[0_0_32px_rgba(56,189,248,0.28)] transition-all duration-300 hover:shadow-[0_0_46px_rgba(168,85,247,0.48)] sm:min-h-12 sm:flex-none sm:px-8 sm:py-3.5"
            >
              <span>Explore Events</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="/#star-birth"
              className="focus-ring-nebula group inline-flex min-h-11 items-center gap-2 rounded-full border border-[#38BDF8]/40 bg-[#080C18]/82 px-5 py-2.5 text-sm font-medium text-[#E0F2FE] shadow-[0_0_24px_rgba(56,189,248,0.14)] transition-all hover:border-[#FDE68A]/65 hover:bg-[#0D152B] hover:text-white sm:min-h-12 sm:px-6"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
              <span>Enter Star Birth</span>
            </Link>
          </div>
          {/* Interactive 6-Chapter Stellar Formation Selector (Single Row on lg+) */}
          <div className="space-y-2 pt-0.5">
            <div
              role="group"
              aria-label="Interactive stellar formation stages"
              className="flex flex-wrap items-center gap-1.5"
            >
              {STELLAR_CHAPTERS.map((ch, idx) => {
                const isSelected = idx === activeChapterIdx;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleSelectChapter(idx)}
                    aria-pressed={isSelected}
                    className={`focus-ring-nebula inline-flex min-h-11 items-center gap-1 rounded-full border px-2.5 py-2 font-mono text-[9px] uppercase tracking-[0.09em] transition-colors cursor-pointer sm:px-2.5 sm:text-[9.5px] sm:tracking-[0.11em] ${
                      isSelected
                        ? "border-[#FDE68A]/70 bg-[#FDE68A]/14 text-white"
                        : "border-white/12 bg-[#080C18]/75 text-[#94A3B8] hover:border-white/30 hover:text-white"
                    }`}
                  >
                    <span className="text-[#F97316]">{ch.code}</span>
                    <span>{ch.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="min-h-[2rem] max-w-xl font-mono text-[10.5px] leading-relaxed text-[#CBD5E1] sm:text-[11px]">
              {activeFeature
                ? FEATURE_NOTES[activeFeature]
                : `${currentChapter.code} // ${currentChapter.statement}`}
            </p>
          </div>
        </div>

        {/* Right Stage (>= md): Living Stellar Evolution Core Protagonist */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          style={shouldReduceMotion ? undefined : { y: stellarY }}
          transition={{ duration: 0.85, ease: COSMIC_EASE }}
          className="hidden md:flex md:col-span-5 lg:col-span-6 relative h-[460px] lg:h-[580px] items-center justify-center"
        >
          {/* Pointer-Proximity Stellar Corona Bloom */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full blur-3xl transition-transform duration-300"
            style={{
              opacity: "calc(0.32 + var(--star-prox, 0) * 0.45)",
              transform: "scale(calc(0.92 + var(--star-prox, 0) * 0.16))",
              background:
                "radial-gradient(circle, rgba(253,224,71,0.22) 0%, rgba(249,115,22,0.14) 34%, rgba(124,58,237,0.14) 64%, transparent 84%)",
            }}
          />
          <StellarFormationVisual
            phase={currentChapter.id}
            charge={1}
            shouldReduceMotion={shouldReduceMotion}
            interactive
            activeFeature={activeFeature}
            onSelectFeature={(part) =>
              setActiveFeature((prev) => (prev === part ? null : part))
            }
            className="h-[420px] w-[420px] lg:h-[540px] lg:w-[540px]"
          />
        </motion.div>
      </motion.div>

      {/* Bottom Institutional Ledger & Intentional Replay Launch */}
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
                <span className="h-1.5 w-1.5 rounded-full bg-[#F97316]/80" aria-hidden="true" />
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
                {CONFIRMED_EVENTS.length} Confirmed Events
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-end gap-4 pt-1 lg:pt-0">
            <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#94A3B8]">
              <Sparkles className="h-3 w-3 text-[#FDE68A]" aria-hidden="true" />
              <span>Chapter {currentChapter.code} · {currentChapter.label}</span>
            </span>

            <button
              type="button"
              onClick={replayLaunch}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[#7E8FA6]/85 transition-colors hover:text-[#E2E8F0] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3 opacity-80" aria-hidden="true" />
              <span>Replay Star Birth</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
