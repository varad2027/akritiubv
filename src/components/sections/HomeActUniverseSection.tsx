"use client";

import { useState, useCallback, type MouseEvent } from "react";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Compass, Handshake, Orbit, Sparkles, Users } from "lucide-react";
import { Reveal, SectionReveal } from "@/components/motion/CosmicReveal";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { SITE_INFO, OPEN_UNIVERSE_HUB_EVENT } from "@/lib/navigation";
import { SPONSORS_CONFIG } from "@/data/sponsors";
import { TEAM_CONFIG } from "@/data/team";
import { COSMIC_EASE, interactiveButtonHover, interactiveButtonTap } from "@/lib/motion";

type PillarId = "about" | "alliances" | "architects";

interface UniversePillar {
  id: PillarId;
  code: string;
  label: string;
  orbitTag: string;
  color: string;
  glowRgba: string;
  href: string;
  ctaLabel: string;
  statusTag: string;
  title: string;
  body: string;
  metaLines: string[];
  cx: number;
  cy: number;
  orbitRx: number;
  orbitRy: number;
  icon: typeof Compass;
}

const UNIVERSE_PILLARS: UniversePillar[] = [
  {
    id: "about",
    code: "01 // GENESIS CHRONICLE",
    label: "About",
    orbitTag: "INNER ORBIT",
    color: "#F97316",
    glowRgba: "rgba(249, 115, 22, 0.28)",
    href: "/universe#about",
    ctaLabel: "Read Genesis Chronicle",
    statusTag: "THEME CONFIRMED",
    title: `${SITE_INFO.theme} — Origin of ${SITE_INFO.name}`,
    body: SITE_INFO.subtitle,
    metaLines: [
      `Host Institution: ${SITE_INFO.institution}`,
      `Festival Edition: ${SITE_INFO.name}`,
      `Schedule Status: ${SITE_INFO.datesLabel}`,
    ],
    cx: 112,
    cy: 86,
    orbitRx: 98,
    orbitRy: 44,
    icon: Compass,
  },
  {
    id: "alliances",
    code: "02 // ORBITAL ALLIANCES",
    label: "Alliances",
    orbitTag: "MID ORBIT",
    color: "#38BDF8",
    glowRgba: "rgba(56, 189, 248, 0.28)",
    href: "/universe#sponsors",
    ctaLabel: "Inspect Orbital Alliances",
    statusTag: "AWAITING CONFIRMATION",
    title: SPONSORS_CONFIG.pendingTitle,
    body: SPONSORS_CONFIG.pendingMessage,
    metaLines: [
      SPONSORS_CONFIG.heading,
      SPONSORS_CONFIG.subheading,
      "Partner Tiers: Pending Official Release",
    ],
    cx: 326,
    cy: 74,
    orbitRx: 138,
    orbitRy: 64,
    icon: Handshake,
  },
  {
    id: "architects",
    code: "03 // HUMAN CONSTELLATION",
    label: "Architects",
    orbitTag: "OUTER ORBIT",
    color: "#A855F7",
    glowRgba: "rgba(168, 85, 247, 0.28)",
    href: "/universe#team",
    ctaLabel: "Meet the Architects",
    statusTag: "ROSTER PENDING",
    title: TEAM_CONFIG.pendingTitle,
    body: TEAM_CONFIG.pendingMessage,
    metaLines: [
      TEAM_CONFIG.heading,
      TEAM_CONFIG.subheading,
      "Council & Leads: Unveiling Shortly",
    ],
    cx: 274,
    cy: 214,
    orbitRx: 176,
    orbitRy: 84,
    icon: Users,
  },
];

/**
 * ACT IV — THE UNIVERSE (`#act-universe`)
 * Tri-Orbital preview of About (NEBULA GENESIS), Orbital Alliances (Sponsors),
 * and Human Constellation (Team), bridging into the full `/universe` destination.
 */
export function HomeActUniverseSection() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { emitCosmicPulse, setGravityWell, reportInteraction } = useUniverse();
  const [activeId, setActiveId] = useState<PillarId>("about");

  const activePillar =
    UNIVERSE_PILLARS.find((pillar) => pillar.id === activeId) ?? UNIVERSE_PILLARS[0];
  const ActiveIcon = activePillar.icon;

  const handleSelectPillar = useCallback(
    (pillar: UniversePillar, event?: MouseEvent<HTMLElement>) => {
      setActiveId(pillar.id);
      reportInteraction(1400);
      if (event) {
        const rect = event.currentTarget.getBoundingClientRect();
        const ox = (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth);
        const oy = (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight);
        emitCosmicPulse({
          originX: ox,
          originY: oy,
          accentColor: pillar.color,
          kind: "pulse",
        });
      }
    },
    [emitCosmicPulse, reportInteraction],
  );

  const handleOpenHub = useCallback(() => {
    window.dispatchEvent(new CustomEvent(OPEN_UNIVERSE_HUB_EVENT));
  }, []);

  return (
    <section
      id="act-universe"
      aria-labelledby="act-universe-heading"
      className="section-anchor relative py-20 sm:py-24 lg:py-28 px-4 sm:px-6 lg:px-8 overflow-x-clip"
    >
      <div className="mx-auto max-w-7xl">
        <SectionReveal>
          <div className="mb-10 lg:mb-14 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[11px] font-mono tracking-[0.22em] uppercase text-sky-300 mb-4">
                <Orbit className="w-3.5 h-3.5" aria-hidden="true" />
                <span>ACT IV // THE UNIVERSE</span>
              </div>
              <h2
                id="act-universe-heading"
                className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white"
              >
                Three Orbits Shaping{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-sky-400 to-violet-400">
                  NEBULA GENESIS
                </span>
              </h2>
              <p className="mt-3 text-sm sm:text-base text-cosmic-muted leading-relaxed">
                Explore the story of {SITE_INFO.name} at {SITE_INFO.institution}, upcoming ecosystem alliances, and the organizing constellation forming behind the scenes.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/universe"
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-sky-400/35 bg-sky-500/15 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-500/25 hover:border-sky-300/60 transition-colors"
              >
                <span>Enter Festival Universe</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={handleOpenHub}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white/90 hover:bg-white/[0.09] hover:border-white/30 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-violet-300" aria-hidden="true" />
                <span>Explore Universe Hub</span>
              </button>
            </div>
          </div>
        </SectionReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left: Tri-Orbital Interactive System SVG */}
          <Reveal className="lg:col-span-7 flex flex-col">
            <div className="relative flex-1 rounded-3xl border border-white/10 bg-cosmic-surface/55 backdrop-blur-md p-5 sm:p-7 overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full blur-3xl transition-colors duration-500"
                style={{ backgroundColor: activePillar.glowRgba }}
              />

              <div className="relative z-10 flex items-center justify-between gap-3 mb-4">
                <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-white/60">
                  TRI-ORBITAL TELEMETRY // SELECT A BODY
                </span>
                <span
                  className="rounded-full border px-3 py-1 text-[10px] font-mono uppercase tracking-[0.18em]"
                  style={{
                    color: activePillar.color,
                    borderColor: `${activePillar.color}55`,
                    backgroundColor: `${activePillar.color}18`,
                  }}
                >
                  {activePillar.orbitTag}
                </span>
              </div>

              <div className="relative mx-auto w-full max-w-[540px] aspect-[16/10]">
                <svg
                  viewBox="0 0 420 260"
                  className="w-full h-full overflow-visible"
                  role="img"
                  aria-label="Tri-Orbital diagram connecting About, Alliances, and Architects around AKRITI 4.0"
                >
                  <defs>
                    <radialGradient id="universeCoreGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                      <stop offset="35%" stopColor={activePillar.color} stopOpacity="0.7" />
                      <stop offset="100%" stopColor={activePillar.color} stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Tilted orbital ellipses */}
                  <g transform="rotate(-11 210 130)">
                    {UNIVERSE_PILLARS.map((pillar) => {
                      const isActive = pillar.id === activePillar.id;
                      return (
                        <ellipse
                          key={pillar.id}
                          cx={210}
                          cy={130}
                          rx={pillar.orbitRx}
                          ry={pillar.orbitRy}
                          fill="none"
                          stroke={pillar.color}
                          strokeOpacity={isActive ? 0.72 : 0.24}
                          strokeWidth={isActive ? 1.8 : 1}
                          strokeDasharray={isActive ? undefined : "4 6"}
                        />
                      );
                    })}
                  </g>

                  {/* Vector link lines from Core to each orbital node */}
                  {UNIVERSE_PILLARS.map((pillar) => {
                    const isActive = pillar.id === activePillar.id;
                    return (
                      <line
                        key={`link-${pillar.id}`}
                        x1={210}
                        y1={130}
                        x2={pillar.cx}
                        y2={pillar.cy}
                        stroke={pillar.color}
                        strokeOpacity={isActive ? 0.65 : 0.16}
                        strokeWidth={isActive ? 1.6 : 0.9}
                      />
                    );
                  })}

                  {/* Central AKRITI Star */}
                  <circle cx={210} cy={130} r={34} fill="url(#universeCoreGlow)" />
                  <circle cx={210} cy={130} r={11} fill="#FFFFFF" />
                  <text
                    x={210}
                    y={156}
                    textAnchor="middle"
                    className="fill-white/85 font-mono text-[9px] tracking-[0.2em] uppercase"
                  >
                    {SITE_INFO.name} CORE
                  </text>

                  {/* Interactive Orbital Bodies */}
                  {UNIVERSE_PILLARS.map((pillar) => {
                    const isActive = pillar.id === activePillar.id;
                    return (
                      <g
                        key={`node-${pillar.id}`}
                        className="cursor-pointer"
                        onClick={() => handleSelectPillar(pillar)}
                      >
                        <circle
                          cx={pillar.cx}
                          cy={pillar.cy}
                          r={isActive ? 26 : 20}
                          fill={pillar.color}
                          fillOpacity={isActive ? 0.22 : 0.1}
                        />
                        {isActive && (
                          <motion.circle
                            cx={pillar.cx}
                            cy={pillar.cy}
                            r={22}
                            fill="none"
                            stroke={pillar.color}
                            strokeWidth={1.5}
                            className="motion-reduce:hidden"
                            initial={{ r: 16, opacity: 0.85 }}
                            animate={
                              prefersReducedMotion ? undefined : { r: 30, opacity: 0 }
                            }
                            transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
                          />
                        )}
                        <circle
                          cx={pillar.cx}
                          cy={pillar.cy}
                          r={isActive ? 11 : 8}
                          fill={pillar.color}
                          stroke="#050814"
                          strokeWidth={2}
                        />
                        <text
                          x={pillar.cx}
                          y={pillar.cy - (pillar.cy > 160 ? 22 : 20)}
                          textAnchor="middle"
                          className="fill-white font-mono text-[10px] font-semibold tracking-[0.14em] uppercase"
                        >
                          {pillar.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Accessible 44px+ Pillar Selector Bar */}
              <div
                role="tablist"
                aria-label="Universe Pillar Selector"
                className="relative z-10 mt-5 grid grid-cols-1 sm:grid-cols-3 gap-2.5"
              >
                {UNIVERSE_PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  const isActive = pillar.id === activePillar.id;
                  return (
                    <motion.button
                      key={pillar.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={(e) => handleSelectPillar(pillar, e)}
                      onMouseEnter={(e) => {
                        if (prefersReducedMotion) return;
                        const rect = e.currentTarget.getBoundingClientRect();
                        setGravityWell({
                          active: true,
                          x: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
                          y: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
                          strength: 0.45,
                          radius: 140,
                          accentColor: pillar.color,
                        });
                      }}
                      onMouseLeave={() => setGravityWell(null)}
                      whileHover={prefersReducedMotion ? undefined : interactiveButtonHover}
                      whileTap={prefersReducedMotion ? undefined : interactiveButtonTap}
                      className={`min-h-11 flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                        isActive
                          ? "bg-white/[0.1] border-white/30 text-white"
                          : "bg-white/[0.03] border-white/10 text-cosmic-muted hover:text-white hover:border-white/25"
                      }`}
                      style={
                        isActive
                          ? { boxShadow: `0 0 22px -8px ${pillar.color}` }
                          : undefined
                      }
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Icon
                          className="w-4 h-4 shrink-0"
                          style={{ color: pillar.color }}
                          aria-hidden="true"
                        />
                        <span className="text-xs font-medium tracking-wide truncate">
                          {pillar.label}
                        </span>
                      </span>
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{
                          backgroundColor: pillar.color,
                          opacity: isActive ? 1 : 0.45,
                        }}
                        aria-hidden="true"
                      />
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* Right: Active Pillar Briefing Card */}
          <Reveal delay={0.08} className="lg:col-span-5 flex flex-col">
            <div className="relative flex-1 rounded-3xl border border-white/10 bg-cosmic-surface/65 backdrop-blur-md p-6 sm:p-8 flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activePillar.id}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: COSMIC_EASE }}
                >
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <span className="text-[11px] font-mono tracking-[0.2em] uppercase text-white/60">
                      {activePillar.code}
                    </span>
                    <span
                      className="rounded-full border px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.16em]"
                      style={{
                        color: activePillar.color,
                        borderColor: `${activePillar.color}4D`,
                        backgroundColor: `${activePillar.color}14`,
                      }}
                    >
                      {activePillar.statusTag}
                    </span>
                  </div>

                  <div className="flex items-start gap-3.5 mb-4">
                    <div
                      className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                      style={{
                        borderColor: `${activePillar.color}44`,
                        backgroundColor: `${activePillar.color}18`,
                      }}
                    >
                      <ActiveIcon
                        className="w-5 h-5"
                        style={{ color: activePillar.color }}
                        aria-hidden="true"
                      />
                    </div>
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                        {activePillar.title}
                      </h3>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-cosmic-muted leading-relaxed mb-6">
                    {activePillar.body}
                  </p>

                  <ul className="space-y-2.5 border-t border-white/10 pt-5 mb-6">
                    {activePillar.metaLines.map((line) => (
                      <li
                        key={line}
                        className="flex items-center gap-2.5 text-xs sm:text-sm text-white/80"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: activePillar.color }}
                          aria-hidden="true"
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-white/10">
                <Link
                  href={activePillar.href}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-medium text-white hover:bg-white/[0.12] hover:border-white/30 transition-colors"
                >
                  <span>{activePillar.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <span className="text-[11px] font-mono text-white/45 text-center sm:text-right">
                  SECTOR: {activePillar.href}
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
