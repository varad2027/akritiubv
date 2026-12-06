"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ExternalLink,
  Handshake,
  Orbit,
  Sparkles,
} from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { Reveal, SectionReveal } from "@/components/motion/CosmicReveal";
import { SPONSORS_CONFIG } from "@/data/sponsors";
import { cn } from "@/lib/utils";

interface OrbitalRelay {
  id: string;
  code: string;
  slotTitle: string;
  orbitRadiusPx: number;
  xPct: number;
  yPct: number;
  accent: string;
  summary: string;
}

const ORBITAL_RELAYS: readonly OrbitalRelay[] = [
  {
    id: "orbit-1",
    code: "ORBIT-I",
    slotTitle: "Institutional Alliance Slot",
    orbitRadiusPx: 74,
    xPct: 24,
    yPct: 30,
    accent: "#38BDF8",
    summary:
      "Primary inner orbit reserved for confirmed ICT MARJ academic & institutional collaborators.",
  },
  {
    id: "orbit-2",
    code: "ORBIT-II",
    slotTitle: "Technical Partner Orbit",
    orbitRadiusPx: 112,
    xPct: 76,
    yPct: 28,
    accent: "#A855F7",
    summary:
      "Mid-plane resonance track designated for verified engineering and hardware/software tool partners.",
  },
  {
    id: "orbit-3",
    code: "ORBIT-III",
    slotTitle: "Ecosystem Support Orbit",
    orbitRadiusPx: 146,
    xPct: 20,
    yPct: 74,
    accent: "#22D3EE",
    summary:
      "Outer harmonic orbital awaiting confirmed ecosystem backers upon official festival announcement.",
  },
  {
    id: "orbit-4",
    code: "ORBIT-IV",
    slotTitle: "Community Alliance Track",
    orbitRadiusPx: 178,
    xPct: 80,
    yPct: 72,
    accent: "#F97316",
    summary:
      "Peripheral outreach orbit reserved for confirmed community allies and campus initiative partners.",
  },
] as const;

/**
 * Sector 06: Sponsors — Orbital Alliance System.
 * Renders a spatial multi-ring orbital network around a central gravitational hub
 * with selectable orbital relay nodes (44x44px+ accessible buttons), live orbit
 * highlighting, and an integrated inspection bar — zero invented brand names or logos.
 */
export function SponsorsSection() {
  const shouldReduceMotion = useReducedMotion();
  const { emitCosmicPulse, setGravityWell, reportInteraction } = useUniverse();
  const stageRef = useRef<HTMLDivElement | null>(null);

  const [activeOrbitId, setActiveOrbitId] = useState<string>("orbit-1");
  const hasSponsors = SPONSORS_CONFIG.items.length > 0;
  const activeRelay =
    ORBITAL_RELAYS.find((r) => r.id === activeOrbitId) ?? ORBITAL_RELAYS[0];

  const activateOrbitNode = (relay: OrbitalRelay, triggerPulse: boolean) => {
    setActiveOrbitId(relay.id);
    reportInteraction(triggerPulse ? 1600 : 600);

    const stageRect = stageRef.current?.getBoundingClientRect();
    const ox = stageRect
      ? (stageRect.left + (stageRect.width * relay.xPct) / 100) /
        Math.max(1, window.innerWidth)
      : 0.5;
    const oy = stageRect
      ? (stageRect.top + (stageRect.height * relay.yPct) / 100) /
        Math.max(1, window.innerHeight)
      : 0.5;

    if (!shouldReduceMotion) {
      setGravityWell({
        active: true,
        x: ox,
        y: oy,
        strength: 0.85,
        radius: 220,
        accentColor: relay.accent,
      });
    }

    if (triggerPulse) {
      emitCosmicPulse({
        originX: ox,
        originY: oy,
        accentColor: relay.accent,
        kind: "pulse",
      });
    }
  };

  return (
    <section
      id="sponsors"
      aria-labelledby="sponsors-heading"
      className="section-anchor relative z-10 overflow-hidden border-b border-[var(--border-subtle)] bg-[#05070E]/30 py-16 sm:py-24"
    >
      {/* Radial Orbital Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_48%_at_50%_54%,rgba(56,189,248,0.10),rgba(168,85,247,0.06)_48%,transparent_76%)]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-10 flex flex-col justify-between gap-5 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-blue)]">
                <Orbit className="h-3.5 w-3.5 text-[var(--accent-orange)]" aria-hidden="true" />
                <span>Sector 06 {"//"} Orbital Alliance System</span>
              </div>
              <h2
                id="sponsors-heading"
                className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
              >
                The <span className="text-gradient-nebula">Alliances</span>
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {SPONSORS_CONFIG.subheading}
              </p>
            </div>

            <Link
              href="/contact"
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-[var(--border-subtle)] bg-[#070B18]/85 px-5 py-2 font-mono text-xs uppercase tracking-wider text-[var(--text-primary)] transition-colors hover:border-[var(--accent-blue)]/60 hover:text-[var(--accent-blue)] lg:self-auto"
            >
              <span>Partner Inquiries</span>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <SectionReveal>
          {hasSponsors ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {SPONSORS_CONFIG.items.map((sponsor) => (
                <article
                  key={sponsor.id}
                  className="nebula-surface flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-white/25"
                >
                  <div className="space-y-4">
                    {sponsor.tier && (
                      <span className="inline-block rounded-full border border-[var(--accent-violet)]/40 bg-[var(--accent-purple)]/15 px-3 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[var(--text-primary)]">
                        {sponsor.tier}
                      </span>
                    )}
                    {sponsor.logo && (
                      <div className="relative flex h-16 items-center justify-start">
                        <Image
                          src={sponsor.logo}
                          alt={`${sponsor.name} logo`}
                          width={160}
                          height={64}
                          className="max-h-14 w-auto object-contain"
                        />
                      </div>
                    )}
                    <h3 className="font-display text-xl font-bold text-[var(--text-primary)]">
                      {sponsor.name}
                    </h3>
                    {sponsor.description && (
                      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                        {sponsor.description}
                      </p>
                    )}
                  </div>

                  {sponsor.websiteUrl && (
                    <a
                      href={sponsor.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="focus-ring-nebula mt-5 inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--accent-blue)] hover:underline"
                    >
                      <span>Visit Partner</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          ) : (
            /* Spatial Orbital Network Stage — Completely Distinct Spatial Composition */
            <div className="space-y-6">
              {/* Interactive Concentric Orbital Plane */}
              <div
                ref={stageRef}
                onMouseLeave={() => setGravityWell(null)}
                className="relative mx-auto flex min-h-[22rem] w-full max-w-5xl items-center justify-center overflow-hidden rounded-full border border-white/[0.08] bg-[radial-gradient(circle_at_50%_50%,rgba(12,18,38,0.88)_0%,rgba(5,7,14,0.82)_72%,transparent_100%)] p-6 sm:min-h-[26rem]"
              >
                {/* Orbital Ring Track SVG Layer */}
                <svg
                  viewBox="0 0 760 400"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  aria-hidden="true"
                >
                  <defs>
                    <radialGradient id="orbital-barycenter" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#FFF7ED" stopOpacity="0.95" />
                      <stop offset="30%" stopColor="#F97316" stopOpacity="0.58" />
                      <stop offset="68%" stopColor={activeRelay.accent} stopOpacity="0.22" />
                      <stop offset="100%" stopColor="#05070E" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Elliptical Orbit Paths */}
                  {ORBITAL_RELAYS.map((relay) => {
                    const isSelected = relay.id === activeOrbitId;
                    const rx = relay.orbitRadiusPx * 1.95;
                    const ry = relay.orbitRadiusPx * 0.92;
                    return (
                      <ellipse
                        key={relay.id}
                        cx="380"
                        cy="200"
                        rx={rx}
                        ry={ry}
                        fill="none"
                        stroke={isSelected ? relay.accent : "rgba(148, 163, 184, 0.22)"}
                        strokeOpacity={isSelected ? 0.82 : 0.42}
                        strokeWidth={isSelected ? 1.8 : 1}
                        strokeDasharray={isSelected ? "10 6" : "4 8"}
                      />
                    );
                  })}

                  {/* Active Gravitational Radial Chord */}
                  <line
                    x1="380"
                    y1="200"
                    x2={(activeRelay.xPct / 100) * 760}
                    y2={(activeRelay.yPct / 100) * 400}
                    stroke={activeRelay.accent}
                    strokeOpacity="0.7"
                    strokeWidth="1.4"
                    strokeDasharray="6 6"
                  />

                  {/* Orbital Anchor Dots visible on all screen sizes */}
                  {ORBITAL_RELAYS.map((relay) => {
                    const isSelected = relay.id === activeOrbitId;
                    return (
                      <circle
                        key={`dot-${relay.id}`}
                        cx={(relay.xPct / 100) * 760}
                        cy={(relay.yPct / 100) * 400}
                        r={isSelected ? 6 : 4}
                        fill={relay.accent}
                        fillOpacity={isSelected ? 1 : 0.72}
                      />
                    );
                  })}

                  {/* Central Hub Glow */}
                  <circle cx="380" cy="200" r="68" fill="url(#orbital-barycenter)" />
                  <motion.circle
                    cx="380"
                    cy="200"
                    r="28"
                    fill="none"
                    stroke={activeRelay.accent}
                    strokeOpacity="0.5"
                    strokeWidth="1.2"
                    animate={shouldReduceMotion ? undefined : { scale: [1, 1.25, 1], opacity: [0.4, 0.8, 0.4] }}
                    transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
                    style={{ transformOrigin: "380px 200px" }}
                  />
                </svg>

                {/* Central Barycenter Identity Badge */}
                <div className="pointer-events-none relative z-10 flex flex-col items-center text-center">
                  <span className="h-3.5 w-3.5 rounded-full bg-[var(--accent-orange)] shadow-[0_0_24px_var(--accent-orange)]" />
                  <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-white/90">
                    Barycenter // Standby
                  </span>
                </div>

                {/* Floating Accessible Orbital Nodes (Desktop & Tablet visual anchors) */}
                <div className="hidden sm:block">
                  {ORBITAL_RELAYS.map((relay) => {
                    const isSelected = relay.id === activeOrbitId;
                    return (
                      <button
                        key={relay.id}
                        type="button"
                        data-orbit-node={relay.id}
                        onMouseEnter={() => activateOrbitNode(relay, false)}
                        onFocus={() => activateOrbitNode(relay, false)}
                        onClick={() => activateOrbitNode(relay, true)}
                        aria-pressed={isSelected}
                        aria-label={`${relay.slotTitle} (${relay.code}) — Roster Pending`}
                        style={{
                          left: `${relay.xPct}%`,
                          top: `${relay.yPct}%`,
                          borderColor: isSelected ? relay.accent : "rgba(255,255,255,0.16)",
                          boxShadow: isSelected ? `0 0 24px ${relay.accent}44` : undefined,
                        }}
                        className={cn(
                          "focus-ring-nebula absolute z-20 flex min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border bg-[#060B18]/92 px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider transition-all duration-300",
                          isSelected ? "scale-105 text-white" : "text-[var(--text-secondary)] hover:text-white",
                        )}
                      >
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: relay.accent }}
                          aria-hidden="true"
                        />
                        <span>{relay.code}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mobile-friendly Orbital Selector Pill Rail */}
              <div
                role="group"
                aria-label="Orbital alliance tracks"
                className="flex flex-wrap items-center justify-center gap-2 sm:hidden"
              >
                {ORBITAL_RELAYS.map((relay) => {
                  const isSelected = relay.id === activeOrbitId;
                  return (
                    <button
                      key={relay.id}
                      type="button"
                      onClick={() => activateOrbitNode(relay, true)}
                      aria-pressed={isSelected}
                      className={cn(
                        "focus-ring-nebula inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider",
                        isSelected
                          ? "border-white/50 bg-white/[0.08] text-white"
                          : "border-white/10 bg-[#060B18]/80 text-[var(--text-secondary)]",
                      )}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: relay.accent }}
                        aria-hidden="true"
                      />
                      <span>{relay.code}</span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Inspection Readout Ribbon (No 2-column box) */}
              <div
                role="status"
                aria-live="polite"
                className="mx-auto flex max-w-4xl flex-col justify-between gap-4 border-t border-b border-white/10 bg-[#040710]/72 px-4 py-5 sm:flex-row sm:items-center sm:px-6"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em]"
                      style={{ color: activeRelay.accent }}
                    >
                      <Handshake className="h-3.5 w-3.5" aria-hidden="true" />
                      {activeRelay.code} {"//"} Pending Confirmation
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      Sponsor Roster Unconfirmed
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                    {activeRelay.slotTitle}
                  </h3>
                  <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                    {activeRelay.summary} {SPONSORS_CONFIG.pendingMessage}
                  </p>
                </div>

                <div className="shrink-0 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                  <Sparkles className="mb-1 inline h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />{" "}
                  Zero Unconfirmed Logos
                </div>
              </div>
            </div>
          )}
        </SectionReveal>
      </div>
    </section>
  );
}
