"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  CalendarClock,
  Lock,
  MapPin,
  RotateCw,
  Sparkles,
} from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { HeroStellarCore } from "@/components/sections/HeroStellarCore";
import {
  COSMIC_EASE,
  PARALLAX_RANGES,
  REPLAY_INTRO_EVENT,
  ambientFloatAnimate,
  ambientFloatTransition,
  imageRevealVariants,
  interactiveButtonHover,
  interactiveButtonTap,
  staggerItemVariants,
} from "@/lib/motion";
import { SITE_INFO } from "@/lib/navigation";

const HERO_TITLE_CHARS = SITE_INFO.name.split("");

/**
 * Chapter 1 — The Genesis: Fullscreen cinematic hero for AKRITI 4.0 — NEBULA GENESIS.
 * Continues seamlessly from the Supernova intro via HeroStellarCore (multi-plane plasma rings,
 * volumetric rays, irregular corona waves, pointer disturbance, scroll evolution), oversized
 * per-glyph title reveal with luminous sheen, energy-reactive CTAs, and orbital continuity.
 */
export function HeroSection() {
  const heroRef = useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { triggerSectionCue } = usePageTransition();
  const [showRegisterNote, setShowRegisterNote] = useState(false);
  const [exploreRippleId, setExploreRippleId] = useState(0);
  const [registerRippleId, setRegisterRippleId] = useState(0);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const artworkY = useTransform(
    scrollYProgress,
    [0, 1],
    PARALLAX_RANGES.backgroundY,
  );
  const artworkScale = useTransform(
    scrollYProgress,
    [0, 1],
    PARALLAX_RANGES.backgroundScale,
  );
  const contentY = useTransform(
    scrollYProgress,
    [0, 1],
    PARALLAX_RANGES.foregroundY,
  );
  const contentOpacity = useTransform(
    scrollYProgress,
    [0, 0.88],
    PARALLAX_RANGES.foregroundOpacity,
  );

  const scrollToTarget = (
    event: React.MouseEvent<HTMLAnchorElement>,
    targetId: string,
  ) => {
    const el = document.getElementById(targetId);
    if (!el) return;
    event.preventDefault();
    el.scrollIntoView({
      behavior: shouldReduceMotion ? "auto" : "smooth",
      block: "start",
    });
    triggerSectionCue(targetId);
    window.history.replaceState(null, "", `#${targetId}`);
  };

  const handleReplayIntro = () => {
    window.dispatchEvent(new Event(REPLAY_INTRO_EVENT));
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      aria-labelledby="hero-title"
      className="section-anchor relative isolate flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden border-b border-[var(--border-subtle)] bg-[#05070E]/18"
    >
      {/* Background Newborn-Star Artwork with Restrained Reveal & Scroll Parallax */}
      <motion.div
        style={{ y: artworkY, scale: artworkScale }}
        className="pointer-events-none absolute inset-0 -z-20 will-change-transform"
        aria-hidden="true"
      >
        <motion.div
          variants={imageRevealVariants}
          initial="hidden"
          animate="visible"
          className="relative h-full w-full"
        >
          <Image
            src="/images/nebula-genesis-hero.jpg"
            alt="Nebula Genesis newborn star igniting within deep-space cosmic nebula clouds"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[70%_45%] opacity-78 sm:object-[66%_46%] lg:object-center"
          />
        </motion.div>
      </motion.div>

      {/* Atmospheric Contrast Scrims + Multi-Plane Interactive Stellar Remnant */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#05070E]/96 via-[#05070E]/74 to-[#05070E]/20 lg:from-[#05070E]/92 lg:via-[#05070E]/56 lg:to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#05070E]/82 via-transparent to-[#05070E]/42" />
        <div className="nebula-grid-overlay absolute inset-0 opacity-38" />
      </div>

      <HeroStellarCore scrollYProgress={scrollYProgress} />

      {/* Main Hero Content */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="pointer-events-none relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-14 sm:px-6 sm:py-20 lg:px-8"
      >
        <motion.div
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.05, delayChildren: 0.02 },
            },
          }}
          initial="hidden"
          animate="visible"
          className="pointer-events-auto max-w-3xl space-y-6 sm:space-y-7"
        >
          {/* ICT MARJ Identification */}
          <motion.div variants={staggerItemVariants}>
            <div className="inline-flex max-w-full items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--border-subtle)] bg-[#0A0F1F]/80 px-3 py-1.5 backdrop-blur-md sm:gap-2.5 sm:px-4">
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent-orange)] shadow-[0_0_10px_var(--accent-orange)] motion-safe:animate-pulse"
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-[var(--text-primary)] sm:text-[11px] sm:tracking-[0.22em]">
                {SITE_INFO.institution}
              </span>
              <span className="text-[var(--text-muted)]" aria-hidden="true">
                {"//"}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--accent-blue)] sm:text-[11px] sm:tracking-[0.18em]">
                Official Technical Festival
              </span>
            </div>
          </motion.div>

          {/* AKRITI 4.0 Individual Glyph Centerpiece + NEBULA GENESIS Treatment */}
          <motion.div variants={staggerItemVariants} className="space-y-4">
            <h1
              id="hero-title"
              aria-label={SITE_INFO.name}
              className="font-display text-5xl font-bold tracking-[-0.03em] drop-shadow-[0_0_32px_rgba(168,85,247,0.28)] sm:text-7xl lg:text-[5.75rem] lg:leading-[0.95] xl:text-[6.25rem]"
            >
              {HERO_TITLE_CHARS.map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  aria-hidden="true"
                  initial={{ opacity: 0, y: 18, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.42,
                    delay: 0.04 + idx * 0.032,
                    ease: COSMIC_EASE,
                  }}
                  className={
                    char === " "
                      ? "inline-block w-3 sm:w-5"
                      : "akriti-title-sheen inline-block"
                  }
                >
                  {char === " " ? "\u00A0" : char}
                </motion.span>
              ))}
            </h1>

            <div className="inline-flex items-center gap-3 rounded-lg border border-white/[0.1] bg-[#070B18]/70 px-3.5 py-2 backdrop-blur-md">
              <span
                aria-hidden="true"
                className="h-4 w-[2px] rounded-full bg-gradient-to-b from-[var(--accent-blue)] via-[var(--accent-violet)] to-[var(--accent-orange)]"
              />
              <p className="font-display text-xl font-bold tracking-[0.12em] sm:text-3xl lg:text-[2.1rem]">
                <span className="akriti-spectrum-flow">{SITE_INFO.theme}</span>
              </p>
              <span
                aria-hidden="true"
                className="hidden font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-secondary)] sm:inline"
              >
                {"//"} {SITE_INFO.creativeDirection}
              </span>
            </div>
          </motion.div>

          {/* Tagline & Concept */}
          <motion.div variants={staggerItemVariants} className="space-y-3">
            <div className="flex items-center gap-2.5">
              <Sparkles
                className="h-4 w-4 shrink-0 text-[var(--accent-orange)]"
                aria-hidden="true"
              />
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.26em] text-[var(--text-primary)] sm:text-sm">
                {SITE_INFO.tagline}
              </p>
            </div>
            <p className="max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {SITE_INFO.subtitle}
            </p>
          </motion.div>

          {/* Dates TBA & Institution Telemetry */}
          <motion.div
            variants={staggerItemVariants}
            className="flex flex-wrap items-center gap-3 pt-1"
          >
            <div className="inline-flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[#0A0F1F]/78 px-3.5 py-2 backdrop-blur-sm">
              <CalendarClock
                className="h-3.5 w-3.5 text-[var(--accent-blue)]"
                aria-hidden="true"
              />
              <span className="font-mono text-xs tracking-wider text-[var(--text-primary)]">
                {SITE_INFO.datesLabel}
              </span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[#0A0F1F]/78 px-3.5 py-2 backdrop-blur-sm">
              <MapPin
                className="h-3.5 w-3.5 text-[var(--accent-violet)]"
                aria-hidden="true"
              />
              <span className="font-mono text-xs tracking-wider text-[var(--text-secondary)]">
                {SITE_INFO.venueLabel}
              </span>
            </div>
          </motion.div>

          {/* Energy-Reactive Primary & Unavailable Registration CTAs */}
          <motion.div variants={staggerItemVariants} className="space-y-3 pt-2">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <motion.div
                whileHover={interactiveButtonHover}
                whileTap={interactiveButtonTap}
                className="relative"
              >
                {exploreRippleId > 0 && (
                  <span
                    key={`exp-${exploreRippleId}`}
                    aria-hidden="true"
                    className="akriti-btn-ripple pointer-events-none absolute inset-0 rounded-md border border-[var(--accent-blue)]/80"
                  />
                )}
                <Link
                  href="/events"
                  data-warp-accent="#38BDF8"
                  onClick={() => setExploreRippleId((n) => n + 1)}
                  className="focus-ring-nebula akriti-warp-source group relative inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-md bg-gradient-to-r from-[var(--accent-purple)] via-[var(--accent-violet)] to-[var(--accent-blue)] px-6 py-3 text-sm font-semibold tracking-wide text-white shadow-[0_0_28px_rgba(124,58,237,0.38)] transition-all duration-200 hover:shadow-[0_0_36px_rgba(56,189,248,0.45)] hover:brightness-110 sm:w-auto"
                >
                  <span>Explore Events</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </motion.div>

              <motion.button
                type="button"
                whileHover={interactiveButtonHover}
                whileTap={interactiveButtonTap}
                onClick={() => {
                  setRegisterRippleId((n) => n + 1);
                  setShowRegisterNote((prev) => !prev);
                }}
                aria-expanded={showRegisterNote}
                aria-describedby="hero-register-status"
                className="focus-ring-nebula relative inline-flex min-h-12 items-center justify-center gap-2 rounded-md border border-[var(--accent-orange)]/45 bg-[#0A0F1F]/80 px-5 py-3 text-sm font-medium text-[var(--text-primary)] backdrop-blur-sm transition-colors hover:border-[var(--accent-orange)]/80 hover:bg-[var(--accent-orange)]/14"
              >
                {registerRippleId > 0 && (
                  <span
                    key={`reg-${registerRippleId}`}
                    aria-hidden="true"
                    className="akriti-btn-ripple pointer-events-none absolute inset-0 rounded-md border border-[var(--accent-orange)]/75"
                  />
                )}
                <Lock
                  className="h-4 w-4 text-[var(--accent-orange)]"
                  aria-hidden="true"
                />
                <span>Register</span>
                <span className="rounded border border-[var(--accent-orange)]/35 bg-[var(--accent-orange)]/12 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--accent-orange)]">
                  Unavailable
                </span>
              </motion.button>
            </div>

            {showRegisterNote && (
              <motion.p
                id="hero-register-status"
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: COSMIC_EASE }}
                className="max-w-lg rounded-md border border-[var(--accent-orange)]/35 bg-[#0A0F1F]/90 px-4 py-2.5 font-mono text-xs leading-relaxed text-[var(--text-secondary)] backdrop-blur-md"
              >
                <span className="font-semibold text-[var(--accent-orange)]">
                  STATUS {"//"} UNAVAILABLE:{" "}
                </span>
                {SITE_INFO.registrationNotice}
              </motion.p>
            )}
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Bottom Scroll Conduit Indicator & Optional Intro Replay */}
      <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 pb-6 pr-16 sm:flex-nowrap sm:gap-4 sm:px-6 sm:pr-6 lg:px-8">
        <a
          href="#home-highlights"
          onClick={(e) => scrollToTarget(e, "home-highlights")}
          className="focus-ring-nebula group relative inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-md py-1 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] sm:gap-3"
          aria-label="Scroll to navigation highlights"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-6 left-2.5 h-6 w-px bg-gradient-to-b from-[var(--accent-blue)]/80 to-transparent motion-safe:animate-pulse"
          />
          <span className="flex h-8 w-5 items-start justify-center rounded-full border border-[var(--border-strong)] p-1">
            <motion.span
              animate={{ y: [0, 8, 0], opacity: [0.9, 0.35, 0.9] }}
              transition={{
                duration: 2.2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="h-1.5 w-1 rounded-full bg-[var(--accent-blue)]"
            />
          </span>
          <motion.span
            animate={ambientFloatAnimate}
            transition={ambientFloatTransition}
            className="inline-flex items-center gap-2"
          >
            <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.18em] sm:text-[11px] sm:tracking-[0.22em]">
              Scroll to Explore
            </span>
            <ArrowDown
              className="h-3.5 w-3.5 text-[var(--accent-blue)] transition-transform duration-200 group-hover:translate-y-0.5"
              aria-hidden="true"
            />
          </motion.span>
        </a>

        <div className="flex shrink-0 items-center gap-4">
          <button
            type="button"
            onClick={handleReplayIntro}
            className="focus-ring-nebula inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[#0A0F1F]/65 px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-blue)]/50 hover:text-[var(--text-primary)] motion-reduce:hidden"
          >
            <RotateCw className="h-3 w-3 text-[var(--accent-blue)]" aria-hidden="true" />
            <span>Replay Intro</span>
          </button>
          <p className="hidden font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)] sm:block">
            {SITE_INFO.creativeDirection} {"//"} SECTOR 01
          </p>
        </div>
      </div>
    </section>
  );
}
