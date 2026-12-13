"use client";

import { useState, type MouseEvent } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { Reveal, useSafeReducedMotion } from "@/components/motion/CosmicReveal";
import { hasConfirmedTeamMembers, TEAM_CONFIG } from "@/data/team";
import { COSMIC_EASE } from "@/lib/motion";
import { SITE_INFO } from "@/lib/navigation";

const COUNCIL_NODES = [
  { id: "council", label: "Organizing Council", cx: 160, cy: 42, color: "#38BDF8" },
  { id: "tech", label: "Technical Leads", cx: 78, cy: 110, color: "#A855F7" },
  { id: "creative", label: "Creative Direction", cx: 242, cy: 110, color: "#38BDF8" },
  { id: "ops", label: "Campus Coordination", cx: 160, cy: 176, color: "#F97316" },
] as const;

/**
 * Team Chapter (`#home-team`) — Architects & Horizon Finale.
 * Interactive Organizing Lattice emblem pairing verified `TEAM_CONFIG` status
 * with converging twilight atmosphere into the global Footer.
 */
export function EditorialTeam() {
  const shouldReduceMotion = useSafeReducedMotion();
  const { emitCosmicPulse, recordSecretDiscovery } = useUniverse();
  const { navigateWithWarp } = usePageTransition();
  const [activeCluster, setActiveCluster] = useState<string>("council");
  const [apexLocked, setApexLocked] = useState(false);
  const hasMembers = hasConfirmedTeamMembers(TEAM_CONFIG);
  const leadMembers = TEAM_CONFIG.members.slice(0, 4);

  const activeNode =
    COUNCIL_NODES.find((n) => n.id === activeCluster) ?? COUNCIL_NODES[0];

  const handleLockApexLattice = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setApexLocked((prev) => !prev);
    emitCosmicPulse({
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#E879F9",
      kind: "constellation-shift",
    });
    recordSecretDiscovery(
      "architects-apex-lock",
      "Architects Outer Lattice",
      "Outer horizon vertices synchronized across the organizing command lattice.",
      "#E879F9",
      { silent: true },
    );
  };

  const handleWarpClick = (
    href: string,
    e: MouseEvent<HTMLAnchorElement>,
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    navigateWithWarp(href, {
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#A855F7",
      secondaryColor: "#38BDF8",
    });
  };

  return (
    <section
      id="home-team"
      aria-labelledby="editorial-team-heading"
      className="section-anchor relative z-10 overflow-hidden border-t border-white/[0.06] bg-gradient-to-b from-[#060811]/56 via-[#060814]/68 to-[#04060B]/92 px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20"
    >
      {/* Subtle Twilight Horizon Aura Flowing Into Footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-64 opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 100%, rgba(168, 85, 247, 0.16) 0%, rgba(56, 189, 248, 0.08) 45%, transparent 76%)",
        }}
      />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left: Team Narrative */}
        <Reveal className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#DDD6FE]">
            <span>05 / 05</span>
            <span className="h-px w-6 bg-[#DDD6FE]/40" aria-hidden="true" />
            <span>The Constellation of Minds</span>
          </div>

          <h2
            id="editorial-team-heading"
            className="font-display text-3xl font-bold tracking-[-0.025em] text-[#F5F6FA] sm:text-4xl lg:text-[2.75rem]"
          >
            {TEAM_CONFIG.heading}
          </h2>

          <p className="text-base font-medium text-[#CBD5E1] sm:text-lg">
            {TEAM_CONFIG.subheading}
          </p>

          <div className="border-l-2 border-[#A855F7]/45 pl-5 sm:pl-6">
            {hasMembers ? (
              <>
                <h3 className="font-display text-lg font-semibold text-[#F5F6FA] sm:text-xl">
                  {TEAM_CONFIG.members.length} Organising{" "}
                  {TEAM_CONFIG.members.length === 1 ? "Member" : "Members"} Confirmed
                </h3>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {leadMembers.map((member) => (
                    <li
                      key={member.id}
                      className="rounded-xl border border-white/10 bg-[#0A0E1C]/70 px-3.5 py-2.5"
                    >
                      <p className="text-sm font-semibold text-[#F5F6FA]">
                        {member.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#38BDF8]">
                        {member.role}
                      </p>
                    </li>
                  ))}
                </ul>
                {SITE_INFO.registrationState !== "open" && (
                  <p className="mt-3.5 font-mono text-[11px] leading-relaxed text-[#7E8FA6]">
                    {SITE_INFO.registrationNotice}
                  </p>
                )}
              </>
            ) : (
              <>
                <h3 className="font-display text-lg font-semibold text-[#F5F6FA] sm:text-xl">
                  {TEAM_CONFIG.pendingTitle}
                </h3>
                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#A1B0C8] sm:text-base">
                  {TEAM_CONFIG.pendingMessage}
                </p>
                {SITE_INFO.registrationState !== "open" && (
                  <p className="mt-3.5 font-mono text-[11px] leading-relaxed text-[#7E8FA6]">
                    {SITE_INFO.registrationNotice}
                  </p>
                )}
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <Link
              href="/universe#team"
              onClick={(e) => handleWarpClick("/universe#team", e)}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-[#0A0E1C]/85 px-6 py-2.5 text-sm font-medium text-[#F5F6FA] backdrop-blur-md transition-colors hover:border-[#A855F7]/50 hover:text-white"
            >
              <span>Explore Human Constellation</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              onClick={(e) => handleWarpClick("/contact", e)}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 px-3 py-2 text-sm font-medium text-[#A1B0C8] underline decoration-white/20 underline-offset-8 transition-colors hover:text-white hover:decoration-white"
            >
              <span>Contact Inquiry Desk</span>
            </Link>
          </div>
        </Reveal>

        {/* Right: Open Floating Human Constellation Graph */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: COSMIC_EASE }}
          className="lg:col-span-5"
        >
          <div className="relative flex flex-col items-center justify-center p-2 sm:p-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 -z-10 rounded-full blur-3xl opacity-60"
              style={{
                background: apexLocked
                  ? "radial-gradient(circle, rgba(232,121,249,0.22) 0%, rgba(168,85,247,0.14) 55%, transparent 80%)"
                  : "radial-gradient(circle, rgba(168,85,247,0.18) 0%, rgba(56,189,248,0.12) 55%, transparent 80%)",
              }}
            />
            <div className="relative flex w-full max-w-[320px] items-center justify-center">
              {/* Hidden Easter Egg #3: Clickable Center Core Node to lock outer perimeter */}
              <button
                type="button"
                onClick={handleLockApexLattice}
                aria-pressed={apexLocked}
                aria-label="Synchronize outer horizon vertices of Organizing Lattice"
                title="Synchronize Outer Constellation"
                className="focus-ring-nebula absolute left-1/2 top-1/2 z-20 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full cursor-pointer"
              >
                <span className="sr-only">Synchronize outer lattice</span>
              </button>

              <svg
                viewBox="0 0 320 218"
                aria-hidden="true"
                className="h-44 w-full"
              >
                {COUNCIL_NODES.map((node) => {
                  const isSelected = node.id === activeNode.id;
                  return (
                    <line
                      key={`line-${node.id}`}
                      x1={160}
                      y1={110}
                      x2={node.cx}
                      y2={node.cy}
                      stroke={apexLocked ? "#E879F9" : node.color}
                      strokeOpacity={apexLocked || isSelected ? "0.92" : "0.26"}
                      strokeDasharray={apexLocked || isSelected ? "6 4" : undefined}
                      className={!shouldReduceMotion && (apexLocked || isSelected) ? "animate-filament-flow" : undefined}
                      strokeWidth={apexLocked || isSelected ? "1.8" : "1.1"}
                    />
                  );
                })}

                <polygon
                  points="160,42 242,110 160,176 78,110"
                  fill={apexLocked ? "rgba(232,121,249,0.08)" : "none"}
                  stroke={apexLocked ? "#E879F9" : "rgba(221,214,254,0.22)"}
                  strokeDasharray="6 6"
                  className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
                  strokeOpacity={apexLocked ? "0.78" : "1"}
                  strokeWidth={apexLocked ? "1.6" : "1"}
                />

                <g
                  className={!shouldReduceMotion ? "animate-orbit-slow" : undefined}
                  style={{ transformOrigin: "160px 110px" }}
                >
                  <circle
                    cx="160"
                    cy="110"
                    r={apexLocked ? "36" : "28"}
                    fill={apexLocked ? "rgba(232,121,249,0.18)" : "rgba(168,85,247,0.1)"}
                    stroke={apexLocked ? "#E879F9" : activeNode.color}
                    strokeDasharray="10 6"
                    strokeOpacity={apexLocked ? "0.8" : "0.4"}
                    strokeWidth="1.2"
                  />
                  <circle cx="188" cy="110" r="2" fill="#38BDF8" />
                </g>
                <circle
                  cx="160"
                  cy="110"
                  r={apexLocked ? "7" : "5.5"}
                  fill={apexLocked ? "#F8FAFC" : "#DDD6FE"}
                  className={!shouldReduceMotion ? "animate-star-breathe" : undefined}
                  style={{ transformOrigin: "160px 110px" }}
                />

                {COUNCIL_NODES.map((node) => {
                  const isSelected = node.id === activeNode.id;
                  return (
                    <g key={`dot-${node.id}`}>
                      {(isSelected || apexLocked) && (
                        <circle
                          cx={node.cx}
                          cy={node.cy}
                          r="13"
                          fill="none"
                          stroke={apexLocked ? "#E879F9" : node.color}
                          strokeOpacity="0.45"
                          className={!shouldReduceMotion ? "animate-radar-pulse" : undefined}
                          style={{ transformOrigin: `${node.cx}px ${node.cy}px` }}
                        />
                      )}
                      <circle
                        cx={node.cx}
                        cy={node.cy}
                        r={isSelected || apexLocked ? "6.5" : "4.5"}
                        fill={apexLocked ? "#E879F9" : node.color}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Accessible Tactile Role Cluster Pills */}
            <div className="mt-4 grid w-full grid-cols-2 gap-2">
              {COUNCIL_NODES.map((node) => {
                const isSelected = node.id === activeNode.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onMouseEnter={() => setActiveCluster(node.id)}
                    onFocus={() => setActiveCluster(node.id)}
                    onClick={(e) => {
                      setActiveCluster(node.id);
                      const rect = e.currentTarget.getBoundingClientRect();
                      emitCosmicPulse({
                        originX:
                          (rect.left + rect.width * 0.5) /
                          Math.max(1, window.innerWidth),
                        originY:
                          (rect.top + rect.height * 0.5) /
                          Math.max(1, window.innerHeight),
                        accentColor: node.color,
                        kind: "pulse",
                      });
                    }}
                    aria-pressed={isSelected}
                    className={`focus-ring-nebula min-h-10 rounded-xl border px-3 py-2 text-left font-mono text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                      isSelected
                        ? "border-white/30 bg-white/[0.08] text-white"
                        : "border-white/[0.08] bg-white/[0.02] text-[#7E8FA6] hover:text-white"
                    }`}
                  >
                    {node.label}
                  </button>
                );
              })}
            </div>

            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.22em] text-[#7E8FA6]">
              {apexLocked
                ? `Outer Lattice Synchronized · ${SITE_INFO.institution}`
                : `${activeNode.label} · ${SITE_INFO.institution}`}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
