"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { StellarFormationVisual } from "@/components/home-editorial/StellarFormationVisual";
import { Reveal, useSafeReducedMotion } from "@/components/motion/CosmicReveal";
import { STAR_BIRTH_STAGES } from "@/data/starBirth";
import { COSMIC_EASE } from "@/lib/motion";

const LazyStellarBirthCanvas = dynamic(
  () =>
    import("@/components/star-birth/StellarBirthCanvas").then(
      (mod) => mod.StellarBirthCanvas,
    ),
  { ssr: false },
);

const GUIDED_STAGE_INTERVAL_MS = 4600;

/**
 * Dedicated Immersive 3D Star Birth Experience (`#star-birth`):
 * Positioned immediately after the Homepage Hero and before Event Discovery.
 * Evolves one persistent Three.js + GLSL scene continuously through all six
 * scientifically grounded chapters of stellar formation without remounts.
 */
export function StarBirthExperienceSection() {
  const shouldReduceMotion = useSafeReducedMotion();
  const { emitCosmicPulse, performanceTier, reportInteraction } = useUniverse();

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageViewportRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [isGuidedPlaying, setIsGuidedPlaying] = useState(false);
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const currentStage =
    STAR_BIRTH_STAGES[activeStageIdx] ?? STAR_BIRTH_STAGES[0];
  const isFirst = activeStageIdx === 0;
  const isLast = activeStageIdx === STAR_BIRTH_STAGES.length - 1;

  // Lazy-activate WebGL scene cleanly as the section nears the viewport (zero Hero LCP cost)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || hasEnteredViewport) return;

    if (window.location.hash === "#star-birth") {
      const hashFrame = window.requestAnimationFrame(() => {
        setHasEnteredViewport(true);
      });
      return () => window.cancelAnimationFrame(hashFrame);
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHasEnteredViewport(true);
          io.disconnect();
        }
      },
      { rootMargin: "320px 0px" },
    );
    io.observe(el);

    return () => io.disconnect();
  }, [hasEnteredViewport]);

  const handleWebGLUnavailable = useCallback(() => {
    setWebglUnavailable(true);
  }, []);

  // Optional user-controlled Guided Journey progression (stops calmly on Stage 06)
  useEffect(() => {
    if (!isGuidedPlaying || shouldReduceMotion) return;
    if (activeStageIdx >= STAR_BIRTH_STAGES.length - 1) {
      const finishTimer = window.setTimeout(() => {
        setIsGuidedPlaying(false);
      }, 0);
      return () => window.clearTimeout(finishTimer);
    }

    const stepTimer = window.setTimeout(() => {
      setActiveStageIdx((prev) =>
        Math.min(STAR_BIRTH_STAGES.length - 1, prev + 1),
      );
    }, GUIDED_STAGE_INTERVAL_MS);

    return () => window.clearTimeout(stepTimer);
  }, [activeStageIdx, isGuidedPlaying, shouldReduceMotion]);

  const selectStageManual = (idx: number) => {
    const clamped = Math.max(0, Math.min(STAR_BIRTH_STAGES.length - 1, idx));
    setIsGuidedPlaying(false);
    setHasEnteredViewport(true);
    setActiveStageIdx(clamped);
    reportInteraction(1400);

    const target = STAR_BIRTH_STAGES[clamped];
    emitCosmicPulse({
      originX: 0.36,
      originY: 0.52,
      accentColor: target.accentColor,
      kind: target.id === "fusion" || target.id === "new-star" ? "flare" : "pulse",
    });
  };

  const handleEnterNursery = () => {
    setHasEnteredViewport(true);
    setActiveStageIdx(0);
    setIsGuidedPlaying(!shouldReduceMotion);
    reportInteraction(2000);
    emitCosmicPulse({
      originX: 0.42,
      originY: 0.48,
      accentColor: "#38BDF8",
      kind: "pulse",
    });
    stageViewportRef.current?.scrollIntoView({
      behavior: shouldReduceMotion ? "auto" : "smooth",
      block: "center",
    });
  };

  const handleToggleGuided = () => {
    setHasEnteredViewport(true);
    if (isGuidedPlaying) {
      setIsGuidedPlaying(false);
      return;
    }
    if (isLast) {
      setActiveStageIdx(0);
    }
    setIsGuidedPlaying(!shouldReduceMotion);
  };

  const handleReplayJourney = () => {
    setHasEnteredViewport(true);
    setActiveStageIdx(0);
    setIsGuidedPlaying(!shouldReduceMotion);
    reportInteraction(1600);
  };

  return (
    <section
      ref={sectionRef}
      id="star-birth"
      aria-labelledby="star-birth-heading"
      className="section-anchor relative z-10 overflow-x-clip border-t border-white/[0.06] bg-gradient-to-b from-[#05070E]/82 via-[#060916]/88 to-[#05070E]/84 px-4 py-10 sm:px-6 sm:py-12 lg:px-8 lg:py-12 [@media(min-width:1024px)_and_(max-height:830px)]:py-5"
    >
      {/* Subtle Environmental Atmospheric Glow Tuned to Current Stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 transition-opacity duration-1000"
        style={{
          background: `radial-gradient(64% 52% at 32% 58%, ${currentStage.accentColor}16 0%, ${currentStage.secondaryColor}12 38%, transparent 74%)`,
        }}
      />

      <div className="mx-auto max-w-7xl">
        {/* Opening Editorial Invitation */}
        <Reveal>
          <div className="mb-6 flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 lg:mb-7 lg:flex-row lg:items-end lg:pb-6 [@media(min-width:1024px)_and_(max-height:830px)]:mb-3.5 [@media(min-width:1024px)_and_(max-height:830px)]:pb-3.5">
            <div className="max-w-2xl space-y-2">
              <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#38BDF8]">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#38BDF8]"
                  aria-hidden="true"
                />
                <span>THE STORY OF A STAR</span>
              </div>
              <h2
                id="star-birth-heading"
                className="font-display text-3xl font-bold uppercase tracking-[-0.025em] leading-[1.03] text-[#F5F6FA] sm:text-4xl lg:text-[2.75rem] [@media(min-width:1024px)_and_(max-height:830px)]:text-[2.15rem]"
              >
                Every Star Has a{" "}
                <span className="text-gradient-nebula font-semibold">
                  Beginning.
                </span>
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-[#B4C0D3] sm:text-base [@media(min-width:1024px)_and_(max-height:830px)]:text-[14.5px]">
                From a cloud of cosmic dust to a brilliant new star, witness the
                extraordinary process that creates the stars illuminating our
                universe.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleEnterNursery}
                className="focus-ring-nebula group inline-flex min-h-11 items-center justify-center gap-2.5 rounded-full border border-[#38BDF8]/40 bg-[#0A1124]/90 px-6 py-3 font-mono text-xs uppercase tracking-[0.18em] text-[#F5F6FA] shadow-[0_0_28px_rgba(56,189,248,0.16)] transition-all duration-300 hover:border-[#FDE68A]/70 hover:bg-[#111A36] hover:text-white cursor-pointer"
              >
                <Compass
                  className="h-4 w-4 text-[#38BDF8] transition-transform duration-300 group-hover:rotate-45"
                  aria-hidden="true"
                />
                <span>Enter the Stellar Nursery</span>
              </button>
            </div>
          </div>
        </Reveal>

        {/* Main Continuous Cosmic Showcase (Visual Left/First, Editorial Text Right/Below) */}
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10 [@media(min-width:1024px)_and_(max-height:830px)]:gap-7">
          {/* Immersive 3D Star Birth Canvas / Lightweight Interactive Fallback */}
          <div
            ref={stageViewportRef}
            id="star-birth-stage"
            className="relative h-[320px] w-full overflow-hidden sm:h-[400px] lg:col-span-7 lg:h-[490px] [@media(min-width:1024px)_and_(max-height:830px)]:h-[365px]"
          >
            {/* Soft Radial Cosmic Vignette Blending Scene Seamlessly Into Space */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10"
              style={{
                background:
                  "radial-gradient(ellipse 72% 70% at 50% 50%, transparent 54%, rgba(5,7,14,0.65) 86%, rgba(5,7,14,0.96) 100%)",
              }}
            />

            {hasEnteredViewport && !webglUnavailable ? (
              <LazyStellarBirthCanvas
                stageIndex={activeStageIdx}
                shouldReduceMotion={shouldReduceMotion}
                performanceTier={performanceTier}
                onWebGLUnavailable={handleWebGLUnavailable}
              />
            ) : (
              <div
                data-star-birth-fallback={webglUnavailable ? "webgl-unavailable" : "standby"}
                className="flex h-full w-full items-center justify-center bg-[#04060D]/80 p-6"
              >
                <StellarFormationVisual
                  phase={currentStage.fallbackPhase}
                  charge={currentStage.fallbackCharge}
                  shouldReduceMotion={shouldReduceMotion}
                  className="h-64 w-64 sm:h-80 sm:w-80 lg:h-[420px] lg:w-[420px]"
                />
              </div>
            )}

            {/* Minimal Unobtrusive Stage Horizon Annotation */}
            <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between gap-2 sm:bottom-5 sm:left-6 sm:right-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#CBD5E1]/90">
                <span style={{ color: currentStage.accentColor }}>
                  Stage {currentStage.code}
                </span>
                <span className="mx-2 text-white/30">{"//"}</span>
                <span>{currentStage.subtitle}</span>
              </p>

              {isGuidedPlaying && (
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#FDE68A]">
                  Guided Journey
                </span>
              )}
            </div>
          </div>

          {/* Right / Lower Editorial Narrative & Stage Navigation */}
          <div className="flex flex-col justify-center space-y-5 lg:col-span-5 [@media(min-width:1024px)_and_(max-height:830px)]:space-y-3">
            {/* Six-Stage Progression Selector (Guaranteed >= 44x44px hit targets, 1 uncrowded row) */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#7E8FA6]">
                <span>Formation Progression</span>
                <span className="text-[#CBD5E1]">
                  {currentStage.code} / 06
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Stellar birth stages"
                className="grid grid-cols-6 gap-1.5"
              >
                {STAR_BIRTH_STAGES.map((stage, idx) => {
                  const isActive = idx === activeStageIdx;
                  const isCompleted = idx < activeStageIdx;
                  return (
                    <button
                      key={stage.id}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Stage ${stage.code}: ${stage.title}`}
                      onClick={() => selectStageManual(idx)}
                      onKeyDown={(e) => {
                        let nextIdx: number | null = null;
                        if (e.key === "ArrowRight") {
                          nextIdx = (idx + 1) % STAR_BIRTH_STAGES.length;
                        } else if (e.key === "ArrowLeft") {
                          nextIdx =
                            (idx - 1 + STAR_BIRTH_STAGES.length) %
                            STAR_BIRTH_STAGES.length;
                        } else if (e.key === "Home") {
                          nextIdx = 0;
                        } else if (e.key === "End") {
                          nextIdx = STAR_BIRTH_STAGES.length - 1;
                        }
                        if (nextIdx !== null) {
                          e.preventDefault();
                          selectStageManual(nextIdx);
                          tabRefs.current[nextIdx]?.focus();
                        }
                      }}
                      className={`focus-ring-nebula group relative flex min-h-11 min-w-11 flex-col items-center justify-center rounded-xl border px-1 py-1.5 transition-all duration-200 cursor-pointer ${
                        isActive
                          ? "border-white/40 bg-white/[0.08] text-white shadow-[0_0_20px_rgba(255,255,255,0.08)]"
                          : isCompleted
                            ? "border-white/15 bg-white/[0.03] text-[#CBD5E1] hover:border-white/30 hover:text-white"
                            : "border-white/10 bg-[#080C18]/75 text-[#7E8FA6] hover:border-white/25 hover:text-white"
                      }`}
                    >
                      <span
                        className="font-mono text-[11px] font-semibold leading-none"
                        style={{
                          color: isActive ? stage.accentColor : undefined,
                        }}
                      >
                        {stage.code}
                      </span>
                      <span className="mt-1 hidden truncate font-mono text-[8.5px] uppercase tracking-[0.06em] sm:block">
                        {stage.shortLabel}
                      </span>
                      <span
                        aria-hidden="true"
                        className="mt-1 h-0.5 w-5 rounded-full transition-opacity sm:hidden"
                        style={{
                          backgroundColor: stage.accentColor,
                          opacity: isActive ? 1 : isCompleted ? 0.55 : 0.2,
                        }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Smoothly Transitioning Editorial Narrative (Zero Remount Jitter) */}
            <div aria-live="polite" className="min-h-[184px] sm:min-h-[180px] [@media(min-width:1024px)_and_(max-height:830px)]:min-h-[132px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentStage.id}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: 8 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 1 }
                      : { opacity: 0, y: -6 }
                  }
                  transition={{ duration: 0.18, ease: COSMIC_EASE }}
                  className="space-y-3.5 [@media(min-width:1024px)_and_(max-height:830px)]:space-y-2"
                >
                  <div className="space-y-1.5 [@media(min-width:1024px)_and_(max-height:830px)]:space-y-1">
                    <p
                      className="font-mono text-[11px] uppercase tracking-[0.22em] [@media(min-width:1024px)_and_(max-height:830px)]:text-[10px] [@media(min-width:1024px)_and_(max-height:830px)]:tracking-[0.14em]"
                      style={{ color: currentStage.accentColor }}
                    >
                      Stage {currentStage.code} {"·"} {currentStage.subtitle}
                    </p>
                    <h3 className="font-display text-2xl font-bold tracking-tight text-[#F5F6FA] sm:text-3xl [@media(min-width:1024px)_and_(max-height:830px)]:text-[1.45rem] [@media(min-width:1024px)_and_(max-height:830px)]:leading-tight">
                      {currentStage.title}
                    </h3>
                  </div>

                  <p className="text-sm leading-relaxed text-[#CBD5E1] sm:text-base [@media(min-width:1024px)_and_(max-height:830px)]:text-[14.5px] [@media(min-width:1024px)_and_(max-height:830px)]:leading-[1.55]">
                    {currentStage.description}
                  </p>

                  {/* Scientific Insight */}
                  <div
                    className="border-l-2 pl-4 pt-0.5 [@media(min-width:1024px)_and_(max-height:830px)]:pl-3.5"
                    style={{ borderColor: currentStage.accentColor }}
                  >
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7E8FA6]">
                      Astrophysics Note
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#B4C0D3] sm:text-[13px]">
                      {currentStage.insight}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Previous / Next, Guided Journey & Replay Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5 [@media(min-width:1024px)_and_(max-width:1240px)]:flex-nowrap [@media(min-width:1024px)_and_(max-width:1240px)]:gap-2 [@media(min-width:1024px)_and_(max-height:830px)]:pt-3">
              <div className="flex items-center gap-2 [@media(min-width:1024px)_and_(max-width:1240px)]:gap-1.5">
                <button
                  type="button"
                  onClick={() => selectStageManual(activeStageIdx - 1)}
                  disabled={isFirst}
                  aria-label="Previous stellar formation stage"
                  className="focus-ring-nebula inline-flex min-h-11 min-w-11 items-center gap-1.5 rounded-full border border-white/15 bg-[#080C18]/80 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#E2E8F0] transition-colors hover:border-white/35 hover:text-white disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer [@media(min-width:1024px)_and_(max-width:1240px)]:gap-1 [@media(min-width:1024px)_and_(max-width:1240px)]:px-2.5 [@media(min-width:1024px)_and_(max-width:1240px)]:text-[10px] [@media(min-width:1024px)_and_(max-width:1240px)]:tracking-[0.06em]"
                >
                  <ChevronLeft className="h-4 w-4 shrink-0 [@media(min-width:1024px)_and_(max-width:1240px)]:h-3.5 [@media(min-width:1024px)_and_(max-width:1240px)]:w-3.5" aria-hidden="true" />
                  <span>Prev</span>
                </button>

                <button
                  type="button"
                  onClick={() => selectStageManual(activeStageIdx + 1)}
                  disabled={isLast}
                  aria-label="Next stellar formation stage"
                  className="focus-ring-nebula inline-flex min-h-11 min-w-11 items-center gap-1.5 rounded-full border border-white/15 bg-[#080C18]/80 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#E2E8F0] transition-colors hover:border-white/35 hover:text-white disabled:cursor-not-allowed disabled:opacity-35 cursor-pointer [@media(min-width:1024px)_and_(max-width:1240px)]:gap-1 [@media(min-width:1024px)_and_(max-width:1240px)]:px-2.5 [@media(min-width:1024px)_and_(max-width:1240px)]:text-[10px] [@media(min-width:1024px)_and_(max-width:1240px)]:tracking-[0.06em]"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4 shrink-0 [@media(min-width:1024px)_and_(max-width:1240px)]:h-3.5 [@media(min-width:1024px)_and_(max-width:1240px)]:w-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-2 [@media(min-width:1024px)_and_(max-width:1240px)]:gap-1.5">
                <button
                  type="button"
                  onClick={handleToggleGuided}
                  aria-pressed={isGuidedPlaying}
                  disabled={shouldReduceMotion}
                  className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#E0F2FE] transition-colors hover:border-[#38BDF8]/65 hover:bg-[#38BDF8]/18 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer [@media(min-width:1024px)_and_(max-width:1240px)]:gap-1.5 [@media(min-width:1024px)_and_(max-width:1240px)]:px-3 [@media(min-width:1024px)_and_(max-width:1240px)]:text-[10px] [@media(min-width:1024px)_and_(max-width:1240px)]:tracking-[0.06em] whitespace-nowrap"
                >
                  {isGuidedPlaying ? (
                    <Pause className="h-3.5 w-3.5 shrink-0 [@media(min-width:1024px)_and_(max-width:1240px)]:h-3 [@media(min-width:1024px)_and_(max-width:1240px)]:w-3" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5 shrink-0 [@media(min-width:1024px)_and_(max-width:1240px)]:h-3 [@media(min-width:1024px)_and_(max-width:1240px)]:w-3" aria-hidden="true" />
                  )}
                  <span>{isGuidedPlaying ? "Pause" : "Guided Journey"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleReplayJourney}
                  aria-label="Replay star birth journey from Stage 01"
                  className="focus-ring-nebula inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border border-white/12 bg-[#080C18]/80 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#94A3B8] transition-colors hover:border-white/30 hover:text-white cursor-pointer [@media(min-width:1024px)_and_(max-width:1240px)]:gap-1 [@media(min-width:1024px)_and_(max-width:1240px)]:px-2.5 [@media(min-width:1024px)_and_(max-width:1240px)]:text-[10px] [@media(min-width:1024px)_and_(max-width:1240px)]:tracking-[0.06em]"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0 [@media(min-width:1024px)_and_(max-width:1240px)]:h-3 [@media(min-width:1024px)_and_(max-width:1240px)]:w-3" aria-hidden="true" />
                  <span className="hidden sm:inline">Replay</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
