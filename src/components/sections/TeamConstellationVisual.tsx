"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Users } from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import {
  COSMIC_EASE,
  COSMIC_VIEWPORT,
  stellarPulseAnimate,
  stellarPulseTransition,
} from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface TeamClusterNode {
  id: number;
  code: string;
  cx: number;
  cy: number;
  r: number;
  color: string;
  label: string;
  scope: string;
}

export const TEAM_CLUSTERS: readonly TeamClusterNode[] = [
  {
    id: 0,
    code: "CLUSTER-00",
    cx: 360,
    cy: 158,
    r: 22,
    color: "#F97316",
    label: "Core Organizing Council",
    scope: "Central festival coordination anchor awaiting verified council roster from ICT MARJ.",
  },
  {
    id: 1,
    code: "CLUSTER-01",
    cx: 360,
    cy: 52,
    r: 15,
    color: "#38BDF8",
    label: "Technical Systems Wing",
    scope: "Interactive digital architecture, event platforms, and apparatus telemetry (pending names).",
  },
  {
    id: 2,
    code: "CLUSTER-02",
    cx: 162,
    cy: 90,
    r: 16,
    color: "#A855F7",
    label: "Creative & Visual Systems",
    scope: "NEBULA GENESIS visual direction, spatial aesthetics, and motion craftsmanship (pending roster).",
  },
  {
    id: 3,
    code: "CLUSTER-03",
    cx: 558,
    cy: 90,
    r: 16,
    color: "#22D3EE",
    label: "Stage & Operations Wing",
    scope: "Schedule synchronization, room readiness, and live operations execution (to be announced).",
  },
  {
    id: 4,
    code: "CLUSTER-04",
    cx: 120,
    cy: 232,
    r: 15,
    color: "#E879F9",
    label: "Outreach & Alliances Wing",
    scope: "Campus communications, inter-institutional invites, and alliance relays (pending leads).",
  },
  {
    id: 5,
    code: "CLUSTER-05",
    cx: 600,
    cy: 232,
    r: 15,
    color: "#60A5FA",
    label: "Logistics & Support Wing",
    scope: "Venue coordination, infrastructure readiness, and participant hospitality (roster pending).",
  },
] as const;

const TEAM_FILAMENTS = [
  { from: 0, to: 1, dashed: false },
  { from: 0, to: 2, dashed: false },
  { from: 0, to: 3, dashed: false },
  { from: 0, to: 4, dashed: false },
  { from: 0, to: 5, dashed: false },
  { from: 2, to: 1, dashed: true },
  { from: 1, to: 3, dashed: true },
  { from: 2, to: 4, dashed: true },
  { from: 3, to: 5, dashed: true },
] as const;

/**
 * Full-width Interactive Human Constellation Network for Sector 08 (Team).
 * Features selectable role-cluster star nodes, live filament signal flow,
 * Arrow-key navigation, mobile touch cluster tabs, and zero fabricated people.
 */
export function TeamConstellationVisual() {
  const shouldReduceMotion = useReducedMotion();
  const { emitCosmicPulse, setGravityWell, reportInteraction } = useUniverse();

  const [selectedNodeId, setSelectedNodeId] = useState<number>(0);
  const [hoveredNodeId, setHoveredNodeId] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const focusedId = hoveredNodeId ?? selectedNodeId;
  const activeCluster =
    TEAM_CLUSTERS.find((n) => n.id === selectedNodeId) ?? TEAM_CLUSTERS[0];

  const connectedLabels = TEAM_FILAMENTS.filter(
    (f) => f.from === selectedNodeId || f.to === selectedNodeId,
  ).map((f) => {
    const otherId = f.from === selectedNodeId ? f.to : f.from;
    return TEAM_CLUSTERS[otherId]?.label ?? "";
  });

  const handleSelectCluster = (node: TeamClusterNode, withPulse: boolean) => {
    setSelectedNodeId(node.id);
    reportInteraction(withPulse ? 1400 : 600);

    const rect = containerRef.current?.getBoundingClientRect();
    const ox = rect
      ? (rect.left + (rect.width * node.cx) / 720) / Math.max(1, window.innerWidth)
      : 0.5;
    const oy = rect
      ? (rect.top + (rect.height * node.cy) / 320) / Math.max(1, window.innerHeight)
      : 0.5;

    if (!shouldReduceMotion) {
      setGravityWell({
        active: true,
        x: ox,
        y: oy,
        strength: 0.85,
        radius: 240,
        accentColor: node.color,
      });
    }

    if (withPulse) {
      emitCosmicPulse({
        originX: ox,
        originY: oy,
        accentColor: node.color,
        kind: "burst",
      });
    }
  };

  const handleNodeKeyDown = (e: KeyboardEvent<SVGGElement>, idx: number) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleSelectCluster(TEAM_CLUSTERS[idx], true);
      return;
    }
    if (
      e.key === "ArrowRight" ||
      e.key === "ArrowDown" ||
      e.key === "ArrowLeft" ||
      e.key === "ArrowUp"
    ) {
      e.preventDefault();
      const step =
        e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
      const nextIdx = (idx + step + TEAM_CLUSTERS.length) % TEAM_CLUSTERS.length;
      handleSelectCluster(TEAM_CLUSTERS[nextIdx], false);
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseLeave={() => {
        setHoveredNodeId(null);
        setGravityWell(null);
      }}
      className="space-y-6"
    >
      {/* Interactive Wide Constellation Coordinate Canvas */}
      <div className="relative overflow-hidden border-y border-white/10 bg-[radial-gradient(ellipse_70%_55%_at_50%_50%,rgba(168,85,247,0.12),rgba(5,7,14,0.68)_72%)] px-2 py-4 sm:px-6 sm:py-6">
        <div className="mb-2 flex items-center justify-between px-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
          <span>HUMAN CONSTELLATION // 6 ROLE CLUSTERS</span>
          <span className="text-[var(--accent-violet)]">ICT MARJ · PROFILES PENDING</span>
        </div>

        <svg
          viewBox="0 0 720 310"
          role="group"
          aria-label="Interactive human constellation network of AKRITI 4.0 organizing clusters"
          className="h-auto w-full select-none"
        >
          <defs>
            <radialGradient id="team-hub-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#A855F7" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#05070E" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Interconnected Signal Filaments */}
          {TEAM_FILAMENTS.map((fil, idx) => {
            const a = TEAM_CLUSTERS[fil.from];
            const b = TEAM_CLUSTERS[fil.to];
            const isLit = fil.from === focusedId || fil.to === focusedId;
            const activeNodeColor = TEAM_CLUSTERS[focusedId]?.color ?? "#A855F7";

            return (
              <g key={idx}>
                <motion.line
                  x1={a.cx}
                  y1={a.cy}
                  x2={b.cx}
                  y2={b.cy}
                  stroke={isLit ? activeNodeColor : "rgba(148,163,184,0.28)"}
                  strokeWidth={isLit ? 1.85 : 1}
                  strokeDasharray={fil.dashed ? "4 5" : undefined}
                  initial={{ pathLength: 0, opacity: 0 }}
                  whileInView={{ pathLength: 1, opacity: isLit ? 0.95 : 0.65 }}
                  viewport={COSMIC_VIEWPORT}
                  transition={{ duration: 0.65, delay: idx * 0.04, ease: COSMIC_EASE }}
                />
                {!fil.dashed && (
                  <line
                    x1={a.cx}
                    y1={a.cy}
                    x2={b.cx}
                    y2={b.cy}
                    stroke={isLit ? "#FFFFFF" : b.color}
                    strokeOpacity={isLit ? 0.88 : 0.35}
                    strokeWidth={isLit ? 1.5 : 0.9}
                    strokeDasharray="6 22"
                    className="animate-filament-flow motion-reduce:hidden"
                  />
                )}
              </g>
            );
          })}

          {/* Selectable Constellation Star Cluster Nodes */}
          {TEAM_CLUSTERS.map((node, i) => {
            const isActive = node.id === selectedNodeId;
            const isHovered = node.id === hoveredNodeId;
            const emphasized = isActive || isHovered;
            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                data-cluster-node={node.id}
                aria-pressed={isActive}
                aria-label={`${node.label} — member roster pending confirmation`}
                onMouseEnter={() => {
                  setHoveredNodeId(node.id);
                  handleSelectCluster(node, false);
                }}
                onFocus={() => setHoveredNodeId(node.id)}
                onBlur={() => setHoveredNodeId(null)}
                onClick={() => handleSelectCluster(node, true)}
                onKeyDown={(e) => handleNodeKeyDown(e, i)}
                className="cursor-pointer focus:outline-none"
              >
                {/* Minimum 44x44+ invisible hit radius */}
                <circle cx={node.cx} cy={node.cy} r={Math.max(24, node.r + 14)} fill="transparent" />
                <motion.circle
                  cx={node.cx}
                  cy={node.cy}
                  r={node.r * (emphasized ? 2.5 : 2)}
                  fill="url(#team-hub-glow)"
                  animate={
                    shouldReduceMotion || !emphasized ? undefined : stellarPulseAnimate
                  }
                  transition={stellarPulseTransition}
                  style={{ transformOrigin: `${node.cx}px ${node.cy}px` }}
                />
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={emphasized ? node.r + 8 : node.r + 4}
                  fill="none"
                  stroke={node.color}
                  strokeOpacity={emphasized ? 0.72 : 0.18}
                  strokeWidth="1.1"
                  strokeDasharray="3 4"
                />
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={emphasized ? node.r + 3 : node.r}
                  fill="#070C1A"
                  stroke={node.color}
                  strokeOpacity={emphasized ? 1 : 0.65}
                  strokeWidth={emphasized ? 2 : 1.3}
                />
                <circle cx={node.cx} cy={node.cy} r={emphasized ? 5 : 3.5} fill="#FFFFFF" />

                {/* Clean SVG Label */}
                <text
                  x={node.cx}
                  y={node.cy + node.r + 21}
                  textAnchor="middle"
                  fill={emphasized ? "#F4F6FB" : "#94A3B8"}
                  fontSize="11"
                  fontFamily="var(--font-jetbrains-mono), monospace"
                  letterSpacing="0.06em"
                >
                  {node.label.split(" ")[0].toUpperCase()}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Responsive Cluster Quick-Select Buttons (44x44px+ touch accessibility) */}
      <div
        role="group"
        aria-label="Team constellation clusters"
        className="flex flex-wrap items-center justify-center gap-2"
      >
        {TEAM_CLUSTERS.map((node) => {
          const active = node.id === selectedNodeId;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => handleSelectCluster(node, true)}
              aria-pressed={active}
              className={cn(
                "focus-ring-nebula inline-flex min-h-11 items-center gap-2 border px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider transition-colors",
                active
                  ? "border-white/45 bg-white/[0.08] text-white"
                  : "border-white/10 bg-[#060914]/85 text-[var(--text-secondary)] hover:border-white/25 hover:text-white",
              )}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: node.color }}
                aria-hidden="true"
              />
              <span>{node.label.replace(" Wing", "").replace(" Network", "")}</span>
            </button>
          );
        })}
      </div>

      {/* Dynamic Role Cluster Profile Placeholder Panel */}
      <div
        role="status"
        aria-live="polite"
        className="mx-auto grid max-w-5xl grid-cols-1 gap-6 border-t border-white/10 pt-6 md:grid-cols-12"
      >
        <div className="space-y-2 md:col-span-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: activeCluster.color }}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              {activeCluster.code} {"//"} {activeCluster.label}
            </span>
            <span className="border border-white/15 bg-[#05070E] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--accent-orange)]">
              Member Profiles Pending
            </span>
          </div>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {activeCluster.scope}
          </p>
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-white/10 pt-3 md:col-span-5 md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
            Connected Filaments
          </p>
          <p className="font-mono text-xs leading-relaxed text-[var(--text-primary)]">
            {connectedLabels.join(" · ")}
          </p>
          <p className="font-mono text-[10px] text-[var(--text-muted)]">
            ICT MARJ // Confirmed names & photos published when supplied
          </p>
        </div>
      </div>
    </div>
  );
}
