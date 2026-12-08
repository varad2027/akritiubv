"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { Reveal } from "@/components/motion/CosmicReveal";
import { SITE_INFO } from "@/lib/navigation";

const CONVERGENCE_DISCIPLINES = [
  { label: "01", title: "Science & Discovery" },
  { label: "02", title: "Engineering & Systems" },
  { label: "03", title: "Creativity & Technology" },
] as const;

/**
 * Editorial About Section (`#home-about`).
 * Anchors the AKRITI 4.0 origin narrative alongside an institutional
 * astronomical crest SVG and verified ICT MARJ festival parameters.
 */
export function EditorialAbout() {
  const { navigateWithWarp } = usePageTransition();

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
      id="home-about"
      aria-labelledby="editorial-about-heading"
      className="section-anchor relative z-10 border-t border-white/[0.08] bg-gradient-to-b from-[#060911] to-[#080B15] px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left: Sculpted Institutional Astronomical Crest & Ledger */}
        <Reveal className="lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0A0E1A]/90 p-6 sm:p-8">
            <div className="flex flex-col items-center justify-center rounded-xl border border-white/[0.06] bg-[#060811] py-8">
              <svg
                viewBox="0 0 220 220"
                aria-hidden="true"
                className="h-44 w-44 sm:h-48 sm:w-48"
              >
                <defs>
                  <radialGradient id="about-crest-core" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFF7ED" stopOpacity="0.95" />
                    <stop offset="35%" stopColor="#F97316" stopOpacity="0.55" />
                    <stop offset="75%" stopColor="#7C3AED" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#060811" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle
                  cx="110"
                  cy="110"
                  r="94"
                  fill="none"
                  stroke="rgba(148,163,184,0.16)"
                  strokeWidth="1"
                  strokeDasharray="3 6"
                />
                <circle
                  cx="110"
                  cy="110"
                  r="68"
                  fill="none"
                  stroke="rgba(56,189,248,0.28)"
                  strokeWidth="1.2"
                />
                <ellipse
                  cx="110"
                  cy="110"
                  rx="86"
                  ry="32"
                  transform="rotate(-28 110 110)"
                  fill="none"
                  stroke="rgba(168,85,247,0.34)"
                  strokeWidth="1"
                />
                <circle cx="110" cy="110" r="36" fill="url(#about-crest-core)" />
                <circle cx="110" cy="110" r="5.5" fill="#FFF7ED" />
                <text
                  x="110"
                  y="194"
                  textAnchor="middle"
                  className="fill-[#94A3B8] font-mono text-[9px] tracking-[0.26em] uppercase"
                >
                  {SITE_INFO.name} · {SITE_INFO.institution}
                </text>
              </svg>
            </div>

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
        </Reveal>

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
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-[#0A0E1C] px-6 py-2.5 text-sm font-medium text-[#F5F6FA] transition-colors hover:border-white/35 hover:text-white"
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
