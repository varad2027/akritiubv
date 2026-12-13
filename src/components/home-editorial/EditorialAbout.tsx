"use client";

import { useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { Reveal, useSafeReducedMotion } from "@/components/motion/CosmicReveal";
import { COSMIC_EASE } from "@/lib/motion";
import { SITE_INFO } from "@/lib/navigation";

const CONVERGENCE_DISCIPLINES = [
  { label: "01", title: "Science & Discovery" },
  { label: "02", title: "Engineering & Systems" },
  { label: "03", title: "Creativity & Technology" },
] as const;

/**
 * About Chapter (`#home-about`) — The Genesis Story.
 * Combines scroll-linked astronomical crest scaling with an interactive
 * Astrolabe Eclipse calibration flip revealing verified identity coordinates.
 */
export function EditorialAbout() {
  const shouldReduceMotion = useSafeReducedMotion();
  const { emitCosmicPulse, reportInteraction, recordSecretDiscovery } = useUniverse();
  const { navigateWithWarp } = usePageTransition();

  const sectionRef = useRef<HTMLElement | null>(null);
  const [eclipsed, setEclipsed] = useState(false);
  const [signalDecoded, setSignalDecoded] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "center center"],
  });
  const crestScale = useTransform(scrollYProgress, [0, 1], [0.92, 1]);
  const crestRotate = useTransform(scrollYProgress, [0, 1], [-8, 0]);

  const handleToggleEclipse = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    reportInteraction(1600);
    setEclipsed((prev) => !prev);
    emitCosmicPulse({
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: eclipsed ? "#38BDF8" : "#F97316",
      kind: "pulse",
    });
  };

  // Hidden Easter Egg #2: Deep-space anomaly beacon orbiting the Genesis Crest
  const handleDecodeSignal = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setSignalDecoded(true);
    emitCosmicPulse({
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#F97316",
      kind: "flare",
    });
    recordSecretDiscovery(
      "genesis-core-signal",
      "Deep-Space Beacon Decoded",
      "Subspace origin pulse confirmed across ICT MARJ Sector 03.",
      "#F97316",
      { silent: true },
    );
  };

  const handleWarpClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    navigateWithWarp("/universe#about", {
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#F97316",
      secondaryColor: "#A855F7",
    });
  };

  return (
    <section
      ref={sectionRef}
      id="home-about"
      aria-labelledby="editorial-about-heading"
      className="section-anchor relative z-10 border-t border-white/[0.08] bg-gradient-to-b from-[#070A14]/76 via-[#080B16]/76 to-[#070913]/76 px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left: Interactive Scroll-Scaled Astronomical Crest */}
        <motion.div
          style={
            shouldReduceMotion
              ? undefined
              : { scale: crestScale, rotate: crestRotate }
          }
          transition={{ duration: 0.4, ease: COSMIC_EASE }}
          className="lg:col-span-5"
        >
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0A0E1B]/88 p-6 backdrop-blur-md sm:p-8">
            {/* Hidden Signal Easter Egg #2: Orbiting Anomaly Beacon Button (valid sibling button) */}
            <button
              type="button"
              onClick={handleDecodeSignal}
              aria-pressed={signalDecoded}
              aria-label="Decode orbiting genesis anomaly beacon"
              title="Orbiting Genesis Anomaly"
              className="focus-ring-nebula group/sig absolute right-8 top-8 z-20 flex h-11 w-11 items-center justify-center rounded-full cursor-pointer"
            >
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                  signalDecoded
                    ? "bg-[#F97316] shadow-[0_0_16px_4px_rgba(249,115,22,0.9)] scale-125"
                    : "bg-[#38BDF8]/75 shadow-[0_0_10px_rgba(56,189,248,0.65)] group-hover/sig:scale-125 group-hover/sig:bg-[#F97316]"
                }`}
              />
            </button>

            <button
              type="button"
              onClick={handleToggleEclipse}
              aria-pressed={eclipsed}
              aria-label="Calibrate AKRITI 4.0 Astronomical Crest"
              className={`focus-ring-nebula group relative flex w-full flex-col items-center justify-center rounded-xl border py-8 transition-all duration-500 cursor-pointer ${
                eclipsed
                  ? "border-[#F97316]/40 bg-[#0D0A16]"
                  : "border-white/[0.06] bg-[#060812] hover:border-white/20"
              }`}
            >
              <svg
                viewBox="0 0 220 220"
                aria-hidden="true"
                className="h-44 w-44 sm:h-48 sm:w-48"
              >
                <defs>
                  <radialGradient id="about-crest-core" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFF7ED" stopOpacity="0.98" />
                    <stop
                      offset="38%"
                      stopColor={eclipsed ? "#FB923C" : "#F97316"}
                      stopOpacity={eclipsed ? "0.78" : "0.52"}
                    />
                    <stop
                      offset="76%"
                      stopColor="#7C3AED"
                      stopOpacity={eclipsed ? "0.34" : "0.18"}
                    />
                    <stop offset="100%" stopColor="#060812" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <g
                  className="origin-center animate-[spin_55s_linear_infinite] motion-reduce:animate-none"
                  style={{ transformOrigin: "110px 110px" }}
                >
                  <circle
                    cx="110"
                    cy="110"
                    r="94"
                    fill="none"
                    stroke="rgba(148,163,184,0.22)"
                    strokeWidth="1"
                    strokeDasharray="3 6"
                  />
                  <circle cx="204" cy="110" r="2.5" fill="#38BDF8" />
                </g>
                <circle
                  cx="110"
                  cy="110"
                  r="68"
                  fill="none"
                  stroke={eclipsed ? "#F97316" : "rgba(56,189,248,0.32)"}
                  strokeOpacity={eclipsed ? "0.65" : "1"}
                  strokeWidth="1.2"
                />
                <ellipse
                  cx="110"
                  cy="110"
                  rx="86"
                  ry="32"
                  transform="rotate(-28 110 110)"
                  fill="none"
                  stroke={eclipsed ? "#E879F9" : "rgba(168,85,247,0.38)"}
                  strokeWidth="1.1"
                />
                <circle
                  cx="110"
                  cy="110"
                  r={eclipsed ? "46" : "36"}
                  fill="url(#about-crest-core)"
                />
                <circle cx="110" cy="110" r={eclipsed ? "8" : "5.5"} fill="#FFF7ED" />
                <text
                  x="110"
                  y="196"
                  textAnchor="middle"
                  className="fill-[#94A3B8] font-mono text-[9px] tracking-[0.24em] uppercase"
                >
                  {eclipsed
                    ? `${SITE_INFO.theme} · ALIGNED`
                    : `${SITE_INFO.name} · ${SITE_INFO.institution}`}
                </text>
              </svg>

              <span className="mt-2 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#7E8FA6] transition-colors group-hover:text-[#F5F6FA]">
                <Sparkles
                  className={`h-3 w-3 ${eclipsed ? "text-[#F97316]" : "text-[#38BDF8]"}`}
                  aria-hidden="true"
                />
                <span>
                  {signalDecoded
                    ? "Deep-Space Origin Beacon Decoded"
                    : eclipsed
                      ? "Stellar Birth Lock Active"
                      : "Click Crest to Calibrate"}
                </span>
              </span>
            </button>

            <dl className="mt-6 divide-y divide-white/[0.08] border-t border-white/[0.08]">
              <div className="flex items-center justify-between py-3 text-sm">
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7E8FA6]">
                  Host Institution
                </dt>
                <dd className="font-medium text-[#F5F6FA]">
                  {SITE_INFO.institution}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3 text-sm">
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7E8FA6]">
                  Official Theme
                </dt>
                <dd className="font-medium text-[#DDD6FE]">
                  {SITE_INFO.theme}
                </dd>
              </div>
              <div className="flex items-center justify-between py-3 text-sm">
                <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7E8FA6]">
                  Schedule Status
                </dt>
                <dd className="font-mono text-xs text-[#E2E8F0]">
                  {SITE_INFO.datesLabel}
                </dd>
              </div>
            </dl>
          </div>
        </motion.div>

        {/* Right: Narrative Prose & Convergence Triad */}
        <Reveal delay={0.08} className="lg:col-span-7 space-y-7">
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#F97316]">
            <span>03 / 05</span>
            <span className="h-px w-6 bg-[#F97316]/40" aria-hidden="true" />
            <span>About AKRITI</span>
          </div>

          <h2
            id="editorial-about-heading"
            className="font-display text-3xl font-bold leading-[1.12] tracking-[-0.025em] text-[#F5F6FA] sm:text-4xl lg:text-[2.75rem]"
          >
            Where Engineering, Science, and Creativity Converge.
          </h2>

          <div className="space-y-4 text-base leading-relaxed text-[#A1B0C8] sm:text-lg">
            <p>
              {SITE_INFO.name} is the technical festival organized by{" "}
              {SITE_INFO.institution}—a gathering space built for technical curiosity, friendly competition, and collaborative problem-solving across disciplines.
            </p>
            <p>
              {SITE_INFO.theme} draws from stellar birth: the moment dispersed matter coalesces under gravity to ignite a newborn star, framing the festival as a shared origin point for campus innovation.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-b border-white/[0.09] py-5 sm:grid-cols-3 sm:gap-6">
            {CONVERGENCE_DISCIPLINES.map((item) => (
              <div key={item.label}>
                <span className="block font-mono text-[10px] tracking-[0.18em] text-[#7E8FA6]">
                  {item.label}
                </span>
                <span className="mt-1 block font-display text-sm font-semibold text-[#F5F6FA]">
                  {item.title}
                </span>
              </div>
            ))}
          </div>

          <div>
            <Link
              href="/universe#about"
              onClick={handleWarpClick}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-[#0A0E1C]/85 px-6 py-2.5 text-sm font-medium text-[#F5F6FA] backdrop-blur-md transition-colors hover:border-[#F97316]/50 hover:text-white"
            >
              <span>Read the Genesis Chronicle</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
