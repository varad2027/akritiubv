"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Compass, Sparkles } from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { Reveal } from "@/components/motion/CosmicReveal";
import { COSMIC_EASE } from "@/lib/motion";
import { SITE_INFO } from "@/lib/navigation";
import { cn } from "@/lib/utils";

interface ChronicleChapter {
  index: string;
  label: string;
  navTitle: string;
  title: string;
  copy: string;
  statusTag: string;
  accentColor: string;
  secondaryColor: string;
  orbScale: number;
  objectPosition: string;
  glowGradient: string;
}

const CHRONICLE_CHAPTERS: readonly ChronicleChapter[] = [
  {
    index: "01",
    label: "Chapter 01 — The Origin",
    navTitle: "The Origin",
    title: "AKRITI 4.0",
    copy: "AKRITI 4.0 is the technical festival organized by ICT MARJ—a gathering space designed for technical curiosity, friendly competition, and collaborative problem-solving across disciplines.",
    statusTag: "Identity Confirmed · ICT MARJ",
    accentColor: "#38BDF8",
    secondaryColor: "#7C3AED",
    orbScale: 1.0,
    objectPosition: "60% 48%",
    glowGradient:
      "radial-gradient(circle, rgba(56,189,248,0.22) 0%, rgba(124,58,237,0.14) 55%, transparent 78%)",
  },
  {
    index: "02",
    label: "Chapter 02 — The Convergence",
    navTitle: "Convergence",
    title: "NEBULA GENESIS",
    copy: "NEBULA GENESIS draws from stellar birth: the moment dispersed matter coalesces under gravity to ignite a newborn star. It frames the festival as an origin point where engineering, science, and creativity converge.",
    statusTag: "Theme Active · Stellar Birth",
    accentColor: "#A855F7",
    secondaryColor: "#E879F9",
    orbScale: 1.07,
    objectPosition: "66% 45%",
    glowGradient:
      "radial-gradient(circle, rgba(168,85,247,0.28) 0%, rgba(232,121,249,0.16) 55%, transparent 78%)",
  },
  {
    index: "03",
    label: "Chapter 03 — The Genesis",
    navTitle: "The Genesis",
    title: "ICT MARJ",
    copy: "Presented under the banner of ICT MARJ, AKRITI 4.0 unites eight confirmed discoveries alongside upcoming workshops, alliances, and campus experiences as official details are finalized.",
    statusTag: "8 Discoveries Live · Dates TBA",
    accentColor: "#F97316",
    secondaryColor: "#38BDF8",
    orbScale: 1.13,
    objectPosition: "68% 46%",
    glowGradient:
      "radial-gradient(circle, rgba(249,115,22,0.28) 0%, rgba(168,85,247,0.18) 54%, transparent 80%)",
  },
] as const;

/**
 * Sector 09: About — The Genesis Chronicle.
 * Interactive 3-chapter narrative experience driven by click/keyboard selection
 * and scroll-linked viewport cues. Evolves an interactive stellar origin orb
 * across Chapters 01–03 while strictly preserving verified identity copy.
 */
export function AboutSection() {
  const shouldReduceMotion = useReducedMotion();
  const { emitCosmicPulse, setGravityWell, reportInteraction } = useUniverse();

  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const orbStageRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<Array<HTMLElement | null>>([]);
  const manualSelectLockedRef = useRef(false);
  const manualUnlockTimerRef = useRef<number | null>(null);

  const activeChapter = CHRONICLE_CHAPTERS[activeChapterIdx] ?? CHRONICLE_CHAPTERS[0];

  // Passive scroll-linked chapter progression via IntersectionObserver (Desktop & Mobile)
  useEffect(() => {
    const elements = chapterRefs.current.filter(
      (el): el is HTMLElement => el !== null,
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (manualSelectLockedRef.current) return;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
            const idxAttr = entry.target.getAttribute("data-chapter-index");
            const idx = Number(idxAttr);
            if (!Number.isNaN(idx) && idx >= 0 && idx < CHRONICLE_CHAPTERS.length) {
              setActiveChapterIdx(idx);
            }
          }
        }
      },
      { threshold: [0.55] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const selectChapter = (idx: number, userInitiated = true) => {
    const target = CHRONICLE_CHAPTERS[idx];
    if (!target) return;

    setActiveChapterIdx(idx);
    if (userInitiated) {
      manualSelectLockedRef.current = true;
      if (manualUnlockTimerRef.current !== null) {
        window.clearTimeout(manualUnlockTimerRef.current);
      }
      manualUnlockTimerRef.current = window.setTimeout(() => {
        manualSelectLockedRef.current = false;
      }, 900);
      reportInteraction(idx === 2 ? 1600 : 800);

      const orbRect = orbStageRef.current?.getBoundingClientRect();
      const ox = orbRect
        ? (orbRect.left + orbRect.width * 0.5) / Math.max(1, window.innerWidth)
        : 0.35;
      const oy = orbRect
        ? (orbRect.top + orbRect.height * 0.5) / Math.max(1, window.innerHeight)
        : 0.5;

      emitCosmicPulse({
        originX: ox,
        originY: oy,
        accentColor: target.accentColor,
        kind: idx === 2 ? "flare" : "pulse",
      });

      if (!shouldReduceMotion) {
        setGravityWell({
          active: true,
          x: ox,
          y: oy,
          strength: idx === 2 ? 1.05 : 0.72,
          radius: 250,
          accentColor: target.accentColor,
        });
        window.setTimeout(() => setGravityWell(null), 900);
      }

      const chapterCard = chapterRefs.current[idx];
      if (chapterCard) {
        chapterCard.scrollIntoView({
          behavior: shouldReduceMotion ? "auto" : "smooth",
          block: "nearest",
        });
      }
    }
  };

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="section-anchor relative z-10 overflow-hidden border-b border-[var(--border-subtle)] bg-[#05070E]/34 py-16 transition-colors duration-700 sm:py-24"
    >
      {/* Dynamic Chapter Ambient Lighting Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{ background: activeChapter.glowGradient }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-10 flex flex-col justify-between gap-5 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-blue)]">
                <Sparkles
                  className="h-3.5 w-3.5 text-[var(--accent-orange)]"
                  aria-hidden="true"
                />
                <span>Sector 09 {"//"} The Genesis Chronicle</span>
              </div>
              <h2
                id="about-heading"
                className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
              >
                The Origin of{" "}
                <span className="text-gradient-nebula">Nebula Genesis</span>
              </h2>
            </div>

            {/* Persistent Chapter Progress Pill */}
            <div
              role="status"
              aria-live="polite"
              className="inline-flex items-center gap-3 self-start rounded-full border border-white/15 bg-[#070B18]/90 px-4 py-2 font-mono text-xs uppercase tracking-wider text-white lg:self-auto"
            >
              <span
                className="h-2 w-2 rounded-full transition-colors duration-300"
                style={{
                  backgroundColor: activeChapter.accentColor,
                  boxShadow: `0 0 12px ${activeChapter.accentColor}`,
                }}
                aria-hidden="true"
              />
              <span>
                Chapter {activeChapter.index} / 0{CHRONICLE_CHAPTERS.length}
              </span>
            </div>
          </div>
        </Reveal>

        {/* Interactive Chapter Navigation Stepper */}
        <div
          role="tablist"
          aria-label="Genesis Chronicle chapters"
          className="mb-8 grid grid-cols-1 gap-2.5 sm:grid-cols-3"
        >
          {CHRONICLE_CHAPTERS.map((chapter, idx) => {
            const isSelected = idx === activeChapterIdx;
            return (
              <button
                key={chapter.index}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => selectChapter(idx, true)}
                className={cn(
                  "focus-ring-nebula group relative flex min-h-12 items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-200 active:scale-[0.985]",
                  isSelected
                    ? "border-white/35 bg-[#0B1226]/92 text-white shadow-[0_8px_28px_-10px_rgba(56,189,248,0.28)]"
                    : "border-white/10 bg-[#060A15]/75 text-[var(--text-secondary)] hover:border-white/25 hover:text-white",
                )}
              >
                <div className="min-w-0">
                  <span
                    className="block font-mono text-[10px] uppercase tracking-[0.2em]"
                    style={{ color: isSelected ? chapter.accentColor : "var(--text-muted)" }}
                  >
                    Chapter {chapter.index}
                  </span>
                  <span className="mt-0.5 block truncate font-display text-sm font-bold">
                    {chapter.navTitle}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-2 w-2 shrink-0 rounded-full transition-transform duration-300",
                    isSelected ? "scale-125" : "opacity-45",
                  )}
                  style={{ backgroundColor: chapter.accentColor }}
                />
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Left Sticky Evolving Stellar Origin Orb Stage */}
          <div
            ref={orbStageRef}
            className="lg:sticky lg:top-24 lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#060A16]/88 p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 font-mono text-[10px] uppercase tracking-[0.18em]">
                <span style={{ color: activeChapter.accentColor }}>
                  {activeChapter.label}
                </span>
                <span className="text-[var(--text-muted)]">
                  {activeChapter.statusTag}
                </span>
              </div>

              <div className="relative mx-auto aspect-square max-w-sm overflow-hidden rounded-full border border-white/15 bg-[#04060D]">
                <motion.div
                  animate={{
                    scale: shouldReduceMotion ? 1 : activeChapter.orbScale,
                  }}
                  transition={{ duration: 0.65, ease: COSMIC_EASE }}
                  className="relative h-full w-full will-change-transform"
                >
                  <Image
                    src="/images/nebula-genesis-hero.jpg"
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 90vw, 384px"
                    style={{ objectPosition: activeChapter.objectPosition }}
                    className="object-cover"
                  />
                </motion.div>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-[radial-gradient(circle,transparent_38%,rgba(4,6,13,0.88)_100%)]"
                />

                {/* Orbital Evolution Rings modulated per chapter */}
                <div
                  aria-hidden="true"
                  className="animate-orbital-spin pointer-events-none absolute inset-4 rounded-full border border-dashed transition-colors duration-500 motion-reduce:hidden"
                  style={{ borderColor: `${activeChapter.accentColor}66` }}
                />
                <div
                  aria-hidden="true"
                  className="animate-orbital-spin-reverse pointer-events-none absolute inset-10 rounded-full border border-dotted transition-colors duration-500 motion-reduce:hidden"
                  style={{ borderColor: `${activeChapter.secondaryColor}77` }}
                />

                {/* Central Harmonic Ring Reveal on Chapter 03 */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-[32%] rounded-full border transition-all duration-700",
                    activeChapterIdx === 2
                      ? "border-[var(--accent-orange)]/75 opacity-100 scale-105"
                      : "border-white/20 opacity-45 scale-95",
                  )}
                />
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-xs text-[var(--text-secondary)]">
                <span>{SITE_INFO.name}</span>
                <span style={{ color: activeChapter.accentColor }}>
                  {SITE_INFO.institution}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Scroll & Click Narrative Progression */}
          <div className="relative space-y-5 pl-6 lg:col-span-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-20 left-2 top-4 w-px bg-white/12"
            >
              <div
                className="w-full transition-all duration-500"
                style={{
                  height: `${((activeChapterIdx + 1) / CHRONICLE_CHAPTERS.length) * 100}%`,
                  background: `linear-gradient(to bottom, #38BDF8, ${activeChapter.accentColor})`,
                }}
              />
            </div>

            {CHRONICLE_CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeChapterIdx;
              return (
                <article
                  key={chapter.index}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  data-chapter-index={idx}
                  className={cn(
                    "group relative rounded-2xl border p-6 transition-all duration-300 sm:p-7",
                    isActive
                      ? "border-white/28 bg-[#0A1022]/90 shadow-[0_18px_48px_-24px_rgba(56,189,248,0.35)]"
                      : "border-white/10 bg-[#060914]/68 opacity-80 hover:opacity-100 hover:border-white/20",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute -left-[22px] top-8 h-3 w-3 rounded-full border bg-[#05070E] transition-transform duration-300",
                      isActive ? "scale-125" : "scale-95 opacity-60",
                    )}
                    style={{
                      borderColor: chapter.accentColor,
                      boxShadow: isActive ? `0 0 12px ${chapter.accentColor}` : undefined,
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => selectChapter(idx, true)}
                    className="focus-ring-nebula w-full text-left"
                    aria-expanded={isActive}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p
                        className="font-mono text-[11px] uppercase tracking-[0.22em]"
                        style={{ color: chapter.accentColor }}
                      >
                        {chapter.label}
                      </p>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        {isActive ? "Active Chapter" : "Select Chapter"}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                      {chapter.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                      {chapter.copy}
                    </p>
                  </button>
                </article>
              );
            })}

            {/* Final Chapter Action Route back to Events or forward to Comms */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="#events"
                className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-lg bg-gradient-to-r from-[var(--accent-purple)] to-[var(--accent-blue)] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-white transition-all hover:brightness-110 active:scale-[0.985]"
              >
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Explore 8 Confirmed Events</span>
              </Link>

              <Link
                href="#contact"
                className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/15 bg-[#070B18]/85 px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-[var(--text-primary)] transition-colors hover:border-[var(--accent-blue)]/60 hover:text-[var(--accent-blue)] active:scale-[0.985]"
              >
                <span>Establish Connection</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
