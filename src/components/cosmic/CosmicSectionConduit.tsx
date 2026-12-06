"use client";

export type ConduitVariant =
  | "lab-to-orbit"
  | "orbit-to-archive"
  | "archive-to-constellation"
  | "constellation-to-universe"
  | "origin-to-comms"
  | "comms-to-horizon";

interface CosmicSectionConduitProps {
  variant: ConduitVariant;
}

const CONDUIT_THEMES: Record<
  ConduitVariant,
  {
    stroke: string;
    secondary: string;
    caption: string;
  }
> = {
  "lab-to-orbit": {
    stroke: "#22D3EE",
    secondary: "#38BDF8",
    caption: "HARMONIC CARRIER // CHAMBER → ORBIT",
  },
  "orbit-to-archive": {
    stroke: "#38BDF8",
    secondary: "#E879F9",
    caption: "ORBITAL VECTOR // ALLIANCES → ARCHIVE",
  },
  "archive-to-constellation": {
    stroke: "#E879F9",
    secondary: "#A855F7",
    caption: "OPTICAL NODES // ARCHIVE → ARCHITECTS",
  },
  "constellation-to-universe": {
    stroke: "#A855F7",
    secondary: "#F97316",
    caption: "CORE CONTINUUM // ARCHITECTS → ORIGIN",
  },
  "origin-to-comms": {
    stroke: "#F97316",
    secondary: "#38BDF8",
    caption: "GENESIS CARRIER // ORIGIN → COMMS",
  },
  "comms-to-horizon": {
    stroke: "#38BDF8",
    secondary: "#F97316",
    caption: "FINAL VECTOR // COMMS → HORIZON",
  },
};

/**
 * Compact GPU-light visual conduit bridging Sectors 05 -> 06 -> 07 -> 08 -> 09
 * so each distinct section environment flows cleanly into the next inside one universe.
 * Strictly `aria-hidden` and non-blocking; static under `prefers-reduced-motion`.
 */
export function CosmicSectionConduit({ variant }: CosmicSectionConduitProps) {
  const theme = CONDUIT_THEMES[variant];

  return (
    <div
      aria-hidden="true"
      data-conduit={variant}
      className="pointer-events-none relative z-20 -my-5 flex h-10 w-full items-center justify-center overflow-hidden"
    >
      <svg
        viewBox="0 0 640 48"
        className="h-10 w-full max-w-3xl"
        preserveAspectRatio="xMidYMid meet"
      >
        <line
          x1="48"
          y1="24"
          x2="592"
          y2="24"
          stroke={theme.stroke}
          strokeOpacity="0.22"
          strokeWidth="1"
          strokeDasharray="3 7"
        />

        {/* Animated Flowing Conduit Trace (auto-hidden via CSS under reduced motion) */}
        <line
          x1="120"
          y1="24"
          x2="520"
          y2="24"
          stroke={theme.secondary}
          strokeOpacity="0.65"
          strokeWidth="1.4"
          strokeDasharray="10 26"
          className="animate-filament-flow motion-reduce:hidden"
        />

        {variant === "lab-to-orbit" && (
          <>
            <path
              d="M276 24 Q298 8 320 24 T364 24"
              fill="none"
              stroke={theme.stroke}
              strokeWidth="1.6"
            />
            <circle cx="320" cy="24" r="3.5" fill={theme.secondary} />
          </>
        )}

        {variant === "orbit-to-archive" && (
          <>
            <ellipse
              cx="320"
              cy="24"
              rx="36"
              ry="12"
              fill="#05070E"
              stroke={theme.stroke}
              strokeOpacity="0.7"
              strokeWidth="1.2"
            />
            <polygon
              points="320,16 328,24 320,32 312,24"
              fill={theme.secondary}
              fillOpacity="0.88"
            />
          </>
        )}

        {variant === "archive-to-constellation" && (
          <>
            <circle cx="292" cy="24" r="2.8" fill={theme.stroke} />
            <circle cx="320" cy="14" r="3.4" fill="#FFF7ED" />
            <circle cx="348" cy="24" r="2.8" fill={theme.secondary} />
            <polyline
              points="292,24 320,14 348,24"
              fill="none"
              stroke={theme.stroke}
              strokeOpacity="0.72"
              strokeWidth="1.1"
            />
          </>
        )}

        {(variant === "constellation-to-universe" ||
          variant === "origin-to-comms" ||
          variant === "comms-to-horizon") && (
          <>
            <circle
              cx="320"
              cy="24"
              r="11"
              fill="#05070E"
              stroke={theme.secondary}
              strokeOpacity="0.65"
              strokeWidth="1.2"
            />
            <circle cx="320" cy="24" r="4.2" fill={theme.secondary} />
          </>
        )}
      </svg>
    </div>
  );
}
