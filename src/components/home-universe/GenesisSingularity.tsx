"use client";

import type { MouseEvent } from "react";
import { Zap } from "lucide-react";

interface GenesisSingularityProps {
  ignitionStage: number;
  flareActive: boolean;
  eclipseMode: boolean;
  triadCount: number;
  activeAccent: string;
  isSelected: boolean;
  onIgnite: (e: MouseEvent<HTMLButtonElement>) => void;
  onInspect: () => void;
}

/**
 * Interactive Central Genesis Singularity (`AKRITI 4.0 // NEBULA GENESIS`).
 * Layered CSS/SVG accretion engine that responds to pointer hover,
 * escalates plasma charge across 3 Ignition stages, and emits a chromatic flare.
 */
export function GenesisSingularity({
  ignitionStage,
  flareActive,
  eclipseMode,
  triadCount,
  activeAccent,
  isSelected,
  onIgnite,
  onInspect,
}: GenesisSingularityProps) {
  const stageLabels = [
    "DORMANT CORE",
    "STAGE 01 // IGNITION",
    "STAGE 02 // PLASMA SHEAR",
    "CRITICAL // COLLAPSE FLARE",
  ];
  const currentLabel = stageLabels[Math.min(ignitionStage, 3)] ?? stageLabels[0];
  const coreScale =
    flareActive ? 1.18 : 1 + Math.min(ignitionStage, 3) * 0.045 + triadCount * 0.015;

  return (
    <div
      className="relative flex flex-col items-center justify-center select-none"
      style={{
        transform: `scale(${coreScale})`,
        transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {/* Expanding Nebula Atmosphere Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-24 rounded-full blur-3xl transition-all duration-700"
        style={{
          background: flareActive
            ? "radial-gradient(circle, rgba(249,115,22,0.55) 0%, rgba(232,121,249,0.34) 38%, rgba(56,189,248,0.16) 65%, transparent 78%)"
            : eclipseMode
              ? "radial-gradient(circle, rgba(168,85,247,0.34) 0%, rgba(56,189,248,0.16) 44%, transparent 74%)"
              : `radial-gradient(circle, ${activeAccent}38 0%, rgba(168,85,247,0.22) 40%, rgba(56,189,248,0.10) 64%, transparent 78%)`,
        }}
      />

      {/* Counter-Rotating SVG Accretion Geometry */}
      <svg
        viewBox="0 0 260 260"
        aria-hidden="true"
        className="pointer-events-none h-52 w-52 lg:h-64 lg:w-64 overflow-visible"
      >
        <defs>
          <radialGradient id="genesis-core-plasma" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="28%" stopColor="#FED7AA" stopOpacity="0.92" />
            <stop offset="56%" stopColor="#F97316" stopOpacity="0.65" />
            <stop offset="82%" stopColor="#A855F7" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#050814" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer dashed harmonic ring */}
        <g
          className="origin-center animate-[spin_42s_linear_infinite] motion-reduce:animate-none"
          style={{ transformOrigin: "130px 130px" }}
        >
          <circle
            cx="130"
            cy="130"
            r="116"
            fill="none"
            stroke={activeAccent}
            strokeOpacity={eclipseMode ? "0.52" : "0.28"}
            strokeWidth="1.2"
            strokeDasharray="6 10"
          />
          <circle cx="246" cy="130" r="3" fill={activeAccent} />
          <circle cx="14" cy="130" r="2.5" fill="#E879F9" />
        </g>

        {/* Tilted orbital ellipse 1 */}
        <g
          className="origin-center animate-[spin_26s_linear_infinite_reverse] motion-reduce:animate-none"
          style={{ transformOrigin: "130px 130px" }}
        >
          <ellipse
            cx="130"
            cy="130"
            rx="102"
            ry="52"
            transform="rotate(-24 130 130)"
            fill="none"
            stroke="#38BDF8"
            strokeOpacity={ignitionStage >= 1 ? "0.62" : "0.32"}
            strokeWidth="1.4"
          />
        </g>

        {/* Tilted orbital ellipse 2 */}
        <g
          className="origin-center animate-[spin_19s_linear_infinite] motion-reduce:animate-none"
          style={{ transformOrigin: "130px 130px" }}
        >
          <ellipse
            cx="130"
            cy="130"
            rx="90"
            ry="44"
            transform="rotate(34 130 130)"
            fill="none"
            stroke="#E879F9"
            strokeOpacity={ignitionStage >= 2 ? "0.7" : "0.35"}
            strokeWidth="1.3"
          />
        </g>

        {/* Ignition Plasma Corona */}
        <circle cx="130" cy="130" r="56" fill="url(#genesis-core-plasma)" />

        {/* Central Four-Point Star Silhouette */}
        <path
          d="M130 82 Q134 126 178 130 Q134 134 130 178 Q126 134 82 130 Q126 126 130 82 Z"
          fill="#FFF7ED"
          opacity={flareActive ? "1" : "0.95"}
        />
        <circle cx="130" cy="130" r="10" fill="#FFFFFF" />
      </svg>

      {/* Interactive Center Hit Button */}
      <button
        type="button"
        onClick={onIgnite}
        onFocus={onInspect}
        onMouseEnter={onInspect}
        data-plate-focus="true"
        aria-label={`Genesis Singularity Core — ${currentLabel}. Activate to charge and trigger flare.`}
        className={`focus-ring-nebula group absolute inset-0 m-auto h-32 w-32 rounded-full border transition-all duration-300 cursor-pointer flex items-center justify-center ${
          isSelected
            ? "border-orange-300/65 bg-orange-400/5 shadow-[0_0_40px_rgba(249,115,22,0.45)]"
            : "border-transparent hover:border-white/25 hover:bg-white/[0.03]"
        }`}
      >
        <span className="sr-only">Charge Central Genesis Singularity</span>
      </button>

      {/* Live Core Stage Badge */}
      <div className="pointer-events-none -mt-3 relative z-10 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#050814]/85 px-3 py-1 backdrop-blur-md">
        <Zap
          className="h-3 w-3 text-orange-400"
          aria-hidden="true"
        />
        <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/85">
          {currentLabel}
        </span>
      </div>
    </div>
  );
}
