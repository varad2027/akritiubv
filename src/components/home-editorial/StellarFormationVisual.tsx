"use client";

import { useId, type MouseEvent } from "react";
import { useUniverse } from "@/components/cosmic/UniverseContext";

export type StellarStagePhase =
  | "void"
  | "nursery"
  | "collapse"
  | "protostar"
  | "fusion"
  | "star";

export type StellarFeaturePart =
  | "cloud"
  | "disk"
  | "jets"
  | "core"
  | "prominence";

interface StellarFormationVisualProps {
  phase: StellarStagePhase;
  /** Normalized 0..1 gravitational compaction/ignition charge ratio */
  charge: number;
  shouldReduceMotion: boolean;
  /** Optional interactive feature inspection inside Homepage Hero */
  interactive?: boolean;
  activeFeature?: StellarFeaturePart | null;
  onSelectFeature?: (part: StellarFeaturePart) => void;
  /** Optional deep-space telemetry probe discovery */
  onSpotProbe?: () => void;
  probeSpotted?: boolean;
  className?: string;
}

const VOID_FIELD_STARS = [
  { x: 56, y: 74, r: 1.1, o: 0.72, c: "#E2E8F0" },
  { x: 118, y: 42, r: 0.9, o: 0.55, c: "#93C5FD" },
  { x: 172, y: 98, r: 1.3, o: 0.45, c: "#FDE68A" },
  { x: 248, y: 54, r: 1.0, o: 0.65, c: "#E0F2FE" },
  { x: 324, y: 88, r: 1.4, o: 0.78, c: "#DDD6FE" },
  { x: 356, y: 158, r: 0.95, o: 0.5, c: "#38BDF8" },
  { x: 42, y: 186, r: 1.2, o: 0.6, c: "#C4B5FD" },
  { x: 88, y: 266, r: 1.05, o: 0.66, c: "#F8FAFC" },
  { x: 146, y: 332, r: 1.35, o: 0.58, c: "#BAE6FD" },
  { x: 262, y: 318, r: 1.1, o: 0.7, c: "#E2E8F0" },
  { x: 334, y: 274, r: 1.25, o: 0.62, c: "#DDD6FE" },
  { x: 294, y: 194, r: 0.85, o: 0.44, c: "#FDE68A" },
] as const;

/**
 * Multi-Layered Six-Chapter Stellar Formation Visual (`From Dust to Starlight`):
 * - `void`: Deep near-empty interstellar space with pinpoint field stars and tenuous cold H2 mist
 * - `nursery`: Towering multi-strata molecular clouds, dense dark Bok globules, and illuminated rims
 * - `collapse`: Irregular asymmetric infalling gas streams and turbulent matter condensation (no crisp border)
 * - `protostar`: Inclined 3D layered dusty accretion disk (feathered irregular dust lane) & bipolar jets
 * - `fusion`: White-gold fusion radiance illuminating asymmetric off-axis molecular clouds (no explosion)
 * - `star`: Textured newborn main-sequence star (procedural granulation, coronal glow, connected prominences, unobtrusive focal markers)
 */
export function StellarFormationVisual({
  phase,
  charge,
  shouldReduceMotion,
  interactive = false,
  activeFeature = null,
  onSelectFeature,
  onSpotProbe,
  probeSpotted = false,
  className = "",
}: StellarFormationVisualProps) {
  const { emitCosmicPulse, recordSecretDiscovery } = useUniverse();
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const nebulaVioletGrad = `sf-neb-v-${rawUid}`;
  const nebulaTealGrad = `sf-neb-t-${rawUid}`;
  const nebulaAmberGrad = `sf-neb-a-${rawUid}`;
  const starPhotosphereGrad = `sf-photo-${rawUid}`;
  const starLimbWarmGrad = `sf-limb-${rawUid}`;
  const starCoronaGrad = `sf-corona-${rawUid}`;
  const starOuterHaloGrad = `sf-halo-${rawUid}`;
  const protostarCoreGrad = `sf-proto-${rawUid}`;
  const fusionShaftGrad = `sf-shaft-${rawUid}`;
  const diskGlowGrad = `sf-disk-${rawUid}`;
  const jetNorthGrad = `sf-jet-n-${rawUid}`;
  const jetSouthGrad = `sf-jet-s-${rawUid}`;
  const globeClipId = `sf-clip-${rawUid}`;
  const softBlurId = `sf-blur-${rawUid}`;
  const mediumBlurId = `sf-mblur-${rawUid}`;
  const granuleFilterId = `sf-granule-${rawUid}`;

  const clampedCharge = Math.max(0, Math.min(1, charge));
  const isVoid = phase === "void";
  const isNursery = phase === "nursery";
  const isCollapse = phase === "collapse";
  const isProtostar = phase === "protostar";
  const isFusion = phase === "fusion";
  const isStar = phase === "star";

  const cloudContractScale = isCollapse
    ? 1.04 - clampedCharge * 0.24
    : isProtostar
      ? 0.88
      : isFusion
        ? 1.04
        : isStar
          ? 0.98
          : 1;

  const backdropOpacity = isVoid
    ? 0.14 + clampedCharge * 0.2
    : isNursery
      ? 0.72
      : isCollapse
        ? 0.86
        : isProtostar
          ? 0.78
          : isFusion
            ? 0.92
            : 0.88;

  const handleProbeClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    emitCosmicPulse({
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#38BDF8",
      kind: "flare",
    });
    recordSecretDiscovery(
      "orbit-probe-ping",
      "Observatory Vessel Logged",
      "Deep-space observer craft synced spectrometer telemetry from the edge of the nebula.",
      "#38BDF8",
      { silent: true },
    );
    onSpotProbe?.();
  };

  const triggerCorePulse = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    emitCosmicPulse({
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: isProtostar ? "#FB923C" : "#FDE68A",
      kind: "flare",
    });
    onSelectFeature?.("core");
  };

  return (
    <div className={`relative select-none ${className}`}>
      {/* ========== LAYER 1: VOLUMETRIC AMBIENT RADIANCE & NEBULA ATMOSPHERE ========== */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[-20%] rounded-full blur-3xl transition-all duration-1000 ${
          !shouldReduceMotion ? "animate-cloud-breathe" : ""
        }`}
        style={{
          opacity: backdropOpacity,
          transform: `scale(${cloudContractScale.toFixed(2)})`,
          background: isVoid
            ? "radial-gradient(circle at 50% 50%, rgba(79,70,229,0.2) 0%, rgba(15,23,42,0.14) 44%, transparent 72%)"
            : isNursery
              ? "radial-gradient(ellipse 90% 80% at 46% 52%, rgba(124,58,237,0.44) 0%, rgba(192,38,211,0.24) 36%, rgba(14,165,233,0.18) 62%, transparent 86%)"
              : isCollapse
                ? "radial-gradient(circle at 50% 50%, rgba(234,88,12,0.34) 0%, rgba(124,58,237,0.42) 34%, rgba(30,58,138,0.28) 62%, transparent 86%)"
                : isProtostar
                  ? "radial-gradient(ellipse 84% 72% at 50% 50%, rgba(251,146,60,0.62) 0%, rgba(168,85,247,0.38) 38%, rgba(56,189,248,0.24) 64%, transparent 86%)"
                  : isFusion
                    ? "radial-gradient(circle at 50% 50%, rgba(255,251,235,0.92) 0%, rgba(253,224,71,0.52) 26%, rgba(249,115,22,0.26) 46%, rgba(168,85,247,0.3) 68%, transparent 88%)"
                    : "radial-gradient(circle at 50% 50%, rgba(255,251,235,0.88) 0%, rgba(251,191,36,0.52) 22%, rgba(234,88,12,0.28) 40%, rgba(124,58,237,0.28) 64%, rgba(56,189,248,0.14) 80%, transparent 94%)",
        }}
      />

      {/* Optional Passive Deep-Space Explorer Vessel Observing Stellar Nursery */}
      {(isVoid || isNursery || isCollapse || isStar) && (
        <button
          type="button"
          onClick={handleProbeClick}
          aria-pressed={probeSpotted}
          aria-label="Inspect exploratory observer vessel monitoring the stellar nursery"
          title="Observer Telemetry Probe"
          className="focus-ring-nebula group absolute right-2 top-3 z-30 flex h-11 w-11 items-center justify-center rounded-full cursor-pointer"
        >
          <svg
            viewBox="0 0 36 22"
            fill="none"
            aria-hidden="true"
            className={`h-4 w-7 transition-all duration-300 ${
              probeSpotted
                ? "opacity-100 scale-110"
                : "opacity-55 group-hover:opacity-100 group-hover:scale-110"
            }`}
          >
            <line
              x1="2"
              y1="14"
              x2="14"
              y2="12"
              stroke="#38BDF8"
              strokeOpacity="0.65"
              strokeWidth="1.2"
              strokeDasharray="2.5 2"
            />
            <polygon
              points="15,7 30,11 15,15 18,11"
              fill={probeSpotted ? "#FDE68A" : "#E2E8F0"}
              stroke="#38BDF8"
              strokeWidth="0.9"
            />
          </svg>
        </button>
      )}

      {/* ========== LAYER 2: DISTINCT SIX-CHAPTER SVG ARCHITECTURES ========== */}
      <svg
        viewBox="0 0 400 400"
        fill="none"
        aria-hidden="true"
        className="relative z-10 h-full w-full overflow-visible"
      >
        <defs>
          <filter id={softBlurId} x="-45%" y="-45%" width="190%" height="190%">
            <feGaussianBlur stdDeviation="9.5" />
          </filter>

          <filter id={mediumBlurId} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="4.5" />
          </filter>

          {/* Procedural Solar Granulation & Surface Temperature Variation Filter */}
          <filter id={granuleFilterId} x="-15%" y="-15%" width="130%" height="130%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.068"
              numOctaves="4"
              seed="14"
              result="noise"
            />
            <feColorMatrix
              type="matrix"
              in="noise"
              values="1 0 0 0 0.15  0 0.65 0 0 0.05  0 0 0.25 0 0  0 0 0 0.58 0"
              result="warmGranules"
            />
            <feComposite in="warmGranules" in2="SourceGraphic" operator="in" />
          </filter>

          <clipPath id={globeClipId}>
            <circle cx="200" cy="200" r="62" />
          </clipPath>

          <radialGradient id={nebulaVioletGrad} cx="45%" cy="46%" r="54%">
            <stop offset="0%" stopColor="#A855F7" stopOpacity="0.54" />
            <stop offset="48%" stopColor="#4338CA" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#05070E" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={nebulaTealGrad} cx="54%" cy="54%" r="54%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.34" />
            <stop offset="46%" stopColor="#7C3AED" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#05070E" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={nebulaAmberGrad} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF7ED" stopOpacity="0.9" />
            <stop offset="32%" stopColor="#FB923C" stopOpacity="0.58" />
            <stop offset="72%" stopColor="#9A3412" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#05070E" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={protostarCoreGrad} cx="50%" cy="46%" r="52%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="28%" stopColor="#FEF08A" />
            <stop offset="62%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#7C2D12" stopOpacity="0.4" />
          </radialGradient>

          <radialGradient id={starOuterHaloGrad} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.42" />
            <stop offset="35%" stopColor="#F97316" stopOpacity="0.24" />
            <stop offset="62%" stopColor="#A855F7" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#05070E" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={starCoronaGrad} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.98" />
            <stop offset="32%" stopColor="#FDE047" stopOpacity="0.72" />
            <stop offset="56%" stopColor="#F97316" stopOpacity="0.36" />
            <stop offset="82%" stopColor="#7C3AED" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#05070E" stopOpacity="0" />
          </radialGradient>

          <radialGradient id={starPhotosphereGrad} cx="44%" cy="42%" r="58%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="28%" stopColor="#FEF9C3" />
            <stop offset="56%" stopColor="#FBBF24" />
            <stop offset="82%" stopColor="#EA580C" />
            <stop offset="96%" stopColor="#9A3412" />
            <stop offset="100%" stopColor="#7C2D12" stopOpacity="0.4" />
          </radialGradient>

          <radialGradient id={starLimbWarmGrad} cx="58%" cy="56%" r="54%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.12" />
            <stop offset="65%" stopColor="#EA580C" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#7C2D12" stopOpacity="0.82" />
          </radialGradient>

          <radialGradient id={fusionShaftGrad} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#FEF08A" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#A855F7" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={diskGlowGrad} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.06" />
            <stop offset="22%" stopColor="#A855F7" stopOpacity="0.72" />
            <stop offset="50%" stopColor="#FFFBEB" stopOpacity="0.98" />
            <stop offset="78%" stopColor="#F97316" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.06" />
          </linearGradient>

          <linearGradient
            id={jetNorthGrad}
            x1="200"
            y1="194"
            x2="200"
            y2="16"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.96" />
            <stop offset="28%" stopColor="#38BDF8" stopOpacity="0.86" />
            <stop offset="72%" stopColor="#A855F7" stopOpacity="0.36" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>

          <linearGradient
            id={jetSouthGrad}
            x1="200"
            y1="206"
            x2="200"
            y2="384"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.96" />
            <stop offset="28%" stopColor="#38BDF8" stopOpacity="0.86" />
            <stop offset="72%" stopColor="#A855F7" stopOpacity="0.36" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Distant Pinpoint Starfield */}
        <g style={{ opacity: isVoid ? 0.95 : isNursery ? 0.65 : isFusion ? 0.45 : 0.72 }}>
          {VOID_FIELD_STARS.map((s, idx) => (
            <circle
              key={idx}
              cx={s.x}
              cy={s.y}
              r={s.r}
              fill={s.c}
              fillOpacity={s.o}
            />
          ))}
        </g>

        {/* ============================================================
            CHAPTER 01 — THE VOID (Vast Interstellar Space & Cold H2 Mist)
           ============================================================ */}
        {isVoid && (
          <g>
            <path
              d="M 48 168 Q 145 132 225 186 T 360 226"
              stroke="#6366F1"
              strokeOpacity={0.18 + clampedCharge * 0.25}
              strokeWidth="1.2"
              strokeDasharray="4 10"
              className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
            />
            <path
              d="M 64 252 Q 168 278 242 214 T 342 150"
              stroke="#38BDF8"
              strokeOpacity={0.14 + clampedCharge * 0.22}
              strokeWidth="1"
              strokeDasharray="3 11"
              className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
            />
            <circle
              cx="200"
              cy="200"
              r={18 + clampedCharge * 12}
              fill={`url(#${nebulaVioletGrad})`}
              opacity={0.28 + clampedCharge * 0.25}
            />
            <circle
              cx="200"
              cy="200"
              r="1.8"
              fill="#DDD6FE"
              fillOpacity={0.35 + clampedCharge * 0.35}
            />
          </g>
        )}

        {/* ============================================================
            CHAPTER 02 — THE STELLAR NURSERY (Molecular Clouds & Bok Globules)
           ============================================================ */}
        {isNursery && (
          <g>
            <path
              d="M 44 246 C 32 182, 82 108, 148 96 C 198 86, 232 126, 276 112 C 334 94, 368 148, 352 214 C 338 276, 286 324, 212 312 C 134 300, 56 306, 44 246 Z"
              fill={`url(#${nebulaVioletGrad})`}
              filter={`url(#${softBlurId})`}
            />
            <path
              d="M 88 164 C 122 108, 224 88, 288 136 C 344 178, 336 266, 266 286 C 184 310, 62 246, 88 164 Z"
              fill={`url(#${nebulaTealGrad})`}
              filter={`url(#${softBlurId})`}
            />
            <path
              d="M 74 282 C 118 232, 134 162, 186 138 C 228 118, 284 148, 326 116"
              stroke="#E879F9"
              strokeOpacity="0.44"
              strokeWidth="1.4"
              strokeDasharray="10 7"
              className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
            />
            <path
              d="M 96 122 C 154 148, 216 144, 268 198 C 304 236, 314 282, 278 318"
              stroke="#38BDF8"
              strokeOpacity="0.38"
              strokeWidth="1.2"
              strokeDasharray="8 8"
              className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
            />
            <g filter={`url(#${softBlurId})`}>
              <path
                d="M 142 224 C 136 186, 174 162, 206 172 C 238 182, 254 214, 232 246 C 210 274, 148 258, 142 224 Z"
                fill="#04060E"
                fillOpacity="0.72"
              />
              <ellipse
                cx="114"
                cy="176"
                rx="38"
                ry="19"
                transform="rotate(-26 114 176)"
                fill="#04060E"
                fillOpacity="0.65"
              />
              <ellipse
                cx="278"
                cy="228"
                rx="34"
                ry="16"
                transform="rotate(22 278 228)"
                fill="#04060E"
                fillOpacity="0.65"
              />
            </g>
            <circle
              cx="198"
              cy="208"
              r={18 + clampedCharge * 12}
              fill={`url(#${nebulaAmberGrad})`}
              filter={`url(#${softBlurId})`}
              opacity={0.28 + clampedCharge * 0.34}
            />
          </g>
        )}

        {/* ============================================================
            CHAPTER 03 — GRAVITATIONAL COLLAPSE (Organic Asymmetric Cloud Streams — Zero Crisp Perimeter)
           ============================================================ */}
        {isCollapse && (
          <g
            className={!shouldReduceMotion ? "animate-orbit-slow" : undefined}
            style={{
              transformOrigin: "200px 200px",
              transform: `scale(${cloudContractScale.toFixed(2)})`,
            }}
          >
            {/* Outer Turbulent Gas Veils Drawn Inward */}
            <g filter={`url(#${softBlurId})`}>
              <path
                d="M 68 184 C 78 106, 166 64, 246 84 C 314 102, 344 182, 304 254 C 266 322, 166 334, 108 278 C 72 244, 62 218, 68 184 Z"
                fill={`url(#${nebulaVioletGrad})`}
                opacity="0.78"
              />
              <path
                d="M 118 148 C 148 118, 224 114, 266 154 C 304 190, 292 254, 238 276 C 176 298, 92 240, 118 148 Z"
                fill={`url(#${nebulaTealGrad})`}
                opacity="0.54"
              />
              {/* Irregular Obscuring Dust Tendrils Around the Condensing Center (Replaces Dashed Oval!) */}
              <path
                d="M 136 208 C 142 178, 178 164, 214 170 C 254 176, 272 204, 256 226 C 234 248, 146 242, 136 208 Z"
                fill="#050712"
                fillOpacity="0.68"
              />
              <path
                d="M 102 222 C 134 234, 174 224, 228 230 C 264 234, 294 218, 306 204"
                stroke="#070A16"
                strokeWidth="14"
                strokeOpacity="0.58"
                strokeLinecap="round"
              />
            </g>

            {/* Asymmetric Spiral Matter Streams Feeding Center */}
            {[
              { deg: 8, c: "#A855F7", w: 2.2 },
              { deg: 76, c: "#38BDF8", w: 1.5 },
              { deg: 152, c: "#C084FC", w: 2 },
              { deg: 224, c: "#FDBA74", w: 1.4 },
              { deg: 296, c: "#38BDF8", w: 1.7 },
            ].map((arm, idx) => (
              <g key={arm.deg} transform={`rotate(${arm.deg} 200 200)`}>
                <path
                  d={`M ${338 - idx * 6} ${128 + idx * 4} Q 252 122 206 192`}
                  stroke={arm.c}
                  strokeOpacity={0.34 + clampedCharge * 0.34}
                  strokeWidth={arm.w}
                  strokeDasharray="16 10"
                  className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
                  filter={`url(#${mediumBlurId})`}
                />
                <circle
                  cx={282 - clampedCharge * 38}
                  cy={146 + clampedCharge * 18}
                  r={idx % 2 === 0 ? 3.4 : 2.2}
                  fill={idx % 2 === 0 ? "#FDBA74" : "#38BDF8"}
                  fillOpacity="0.82"
                  filter={`url(#${mediumBlurId})`}
                />
              </g>
            ))}

            {/* Buried Heating Core Peeking Through Condensing Dust */}
            <circle
              cx="200"
              cy="200"
              r={32 + clampedCharge * 14}
              fill={`url(#${nebulaAmberGrad})`}
              filter={`url(#${mediumBlurId})`}
              opacity={0.78 + clampedCharge * 0.22}
            />
            <circle
              cx="200"
              cy="200"
              r={9 + clampedCharge * 5}
              fill="#FDBA74"
              filter={`url(#${mediumBlurId})`}
              opacity="0.9"
            />
          </g>
        )}

        {/* ============================================================
            CHAPTER 04 — THE PROTOSTAR (Feathered Layered Dust Band & Orthogonal Bipolar Jets)
           ============================================================ */}
        {isProtostar && (
          <g transform="rotate(-14 200 200)">
            {/* Back Half of Glowing Circumstellar Accretion Disk */}
            <path
              d="M 48 200 A 152 38 0 0 1 352 200"
              stroke={`url(#${diskGlowGrad})`}
              strokeWidth="12"
              strokeOpacity="0.58"
              strokeLinecap="round"
              filter={`url(#${mediumBlurId})`}
            />
            <path
              d="M 84 200 A 116 25 0 0 1 316 200"
              stroke="#FDE68A"
              strokeWidth="3.2"
              strokeOpacity="0.72"
              strokeDasharray="14 8"
              className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
            />

            {/* Orthogonal North & South Supersonic Bipolar Jets */}
            <g className={!shouldReduceMotion ? "animate-jet-pulse" : undefined}>
              <polygon points="194,186 172,18 228,18 206,186" fill={`url(#${jetNorthGrad})`} />
              <line x1="200" y1="186" x2="200" y2="24" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.85" />
              <path d="M 188 94 Q 200 84 212 94" stroke="#E0F2FE" strokeWidth="1.6" strokeOpacity="0.82" />
              <path d="M 182 52 Q 200 40 218 52" stroke="#38BDF8" strokeWidth="1.4" strokeOpacity="0.72" />

              <polygon points="194,214 172,382 228,382 206,214" fill={`url(#${jetSouthGrad})`} />
              <line x1="200" y1="214" x2="200" y2="376" stroke="#FFFFFF" strokeWidth="1.8" strokeOpacity="0.85" />
              <path d="M 188 306 Q 200 316 212 306" stroke="#E0F2FE" strokeWidth="1.6" strokeOpacity="0.82" />
              <path d="M 182 348 Q 200 360 218 348" stroke="#38BDF8" strokeWidth="1.4" strokeOpacity="0.72" />
            </g>

            {/* Protostellar Glowing Envelope & Core */}
            <circle cx="200" cy="200" r="68" fill={`url(#${nebulaAmberGrad})`} filter={`url(#${mediumBlurId})`} opacity="0.88" />
            <circle
              cx="200"
              cy="200"
              r="28"
              fill={`url(#${protostarCoreGrad})`}
              className={!shouldReduceMotion ? "animate-star-breathe" : undefined}
              style={{ transformOrigin: "200px 200px" }}
            />
            <circle cx="200" cy="200" r="10" fill="#FFFBEB" />

            {/* Front Half: Layered Feathered Equatorial Dust Torus (Replaces Solid Black Bar) */}
            <g filter={`url(#${softBlurId})`} opacity="0.92">
              <path
                d="M 40 202 C 92 246, 308 248, 362 200 C 312 232, 92 232, 40 202 Z"
                fill="#04060E"
              />
            </g>
            <g filter={`url(#${mediumBlurId})`}>
              <path
                d="M 54 203 A 146 35 0 0 0 346 203"
                stroke="#070A16"
                strokeWidth="9.5"
                strokeOpacity="0.88"
              />
              <path
                d="M 76 201 A 124 28 0 0 0 324 201"
                stroke="#1E1B4B"
                strokeWidth="4.5"
                strokeOpacity="0.65"
                strokeDasharray="24 10"
              />
            </g>
            {/* Lit Inner Edge Skimming Over Dusty Equatorial Belt */}
            <path
              d="M 68 202 A 132 32 0 0 0 332 202"
              stroke={`url(#${diskGlowGrad})`}
              strokeWidth="2.8"
              strokeOpacity="0.9"
            />
            <path
              d="M 96 201 A 104 22 0 0 0 304 201"
              stroke="#FFFBEB"
              strokeWidth="1.4"
              strokeOpacity="0.84"
              strokeDasharray="18 10"
              className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
            />
          </g>
        )}

        {/* ============================================================
            CHAPTER 05 — HYDROGEN FUSION (Asymmetric Molecular Cloud Illumination — Zero Kidney Blobs)
           ============================================================ */}
        {isFusion && (
          <g>
            {/* Three Asymmetrical Organic Outer Molecular Cloud Shelves (Replaced Symmetric Flanking Blobs!) */}
            <g filter={`url(#${softBlurId})`}>
              {/* Top-left irregular drifting dust pillar */}
              <path
                d="M -12 42 C 42 54, 118 88, 128 134 C 138 172, 74 176, 32 146 C -4 120, -18 82, -12 42 Z"
                fill="#070917"
                fillOpacity="0.68"
              />
              {/* Bottom-right receding stratified nebula bank */}
              <path
                d="M 248 286 C 292 254, 368 258, 412 292 C 420 344, 386 392, 314 388 C 254 384, 218 314, 248 286 Z"
                fill="#060816"
                fillOpacity="0.66"
              />
              {/* Subtle upper-right outer dust filament */}
              <path
                d="M 312 36 C 344 58, 378 102, 398 148 C 414 96, 402 42, 358 18 Z"
                fill="#080B1A"
                fillOpacity="0.54"
              />
            </g>

            {/* Warm Golden Ionization Edge Glow Along Facing Cloud Surfaces */}
            <path
              d="M 48 68 C 86 84, 118 108, 126 138"
              stroke="#FDE68A"
              strokeOpacity="0.45"
              strokeWidth="2.4"
              filter={`url(#${mediumBlurId})`}
            />
            <path
              d="M 254 282 C 288 262, 336 262, 382 282"
              stroke="#FDBA74"
              strokeOpacity="0.4"
              strokeWidth="2.4"
              filter={`url(#${mediumBlurId})`}
            />

            {/* Crepuscular Light Shafts Streaming Outward Through Cloud Openings */}
            <g className={!shouldReduceMotion ? "animate-prominence-shimmer" : undefined} style={{ transformOrigin: "200px 200px" }}>
              <polygon points="200,200 138,24 196,16" fill={`url(#${fusionShaftGrad})`} opacity="0.42" />
              <polygon points="200,200 242,22 302,48" fill={`url(#${fusionShaftGrad})`} opacity="0.38" />
              <polygon points="200,200 378,154 374,232" fill={`url(#${fusionShaftGrad})`} opacity="0.42" />
              <polygon points="200,200 218,376 144,374" fill={`url(#${fusionShaftGrad})`} opacity="0.4" />
              <polygon points="200,200 26,258 18,176" fill={`url(#${fusionShaftGrad})`} opacity="0.38" />
            </g>

            {/* Subsiding Residual Polar Outflow Hairline */}
            <line x1="200" y1="86" x2="200" y2="314" stroke="#BAE6FD" strokeOpacity="0.28" strokeWidth="1.1" />

            {/* Sustained Luminous Hydrogen Fusion Atmosphere & Seamless Soft Core */}
            <circle cx="200" cy="200" r="144" fill={`url(#${starCoronaGrad})`} />
            <circle
              cx="200"
              cy="200"
              r="58"
              fill={`url(#${starPhotosphereGrad})`}
              filter={`url(#${softBlurId})`}
              opacity="0.76"
            />
            <circle
              cx="200"
              cy="200"
              r="46"
              fill={`url(#${starPhotosphereGrad})`}
              className={!shouldReduceMotion ? "animate-star-breathe" : undefined}
              style={{ transformOrigin: "200px 200px" }}
            />
            <circle cx="200" cy="200" r="24" fill="#FFFFFF" opacity="0.94" filter={`url(#${softBlurId})`} />
            <circle cx="200" cy="200" r="14" fill="#FFFFFF" />
          </g>
        )}

        {/* ============================================================
            CHAPTER 06 — AKRITI 4.0: NEWBORN MAIN-SEQUENCE STAR (Solar Granulation, Layered Corona & Connected Prominences)
           ============================================================ */}
        {isStar && (
          <g>
            {/* Outer Volumetric Atmospheric Halo Extending Cleanly Into Nebula */}
            <circle cx="200" cy="200" r="186" fill={`url(#${starOuterHaloGrad})`} />

            {/* Background Ecliptic Circumstellar Dust Trace (Behind Star) */}
            <g transform="rotate(-14 200 200)">
              <path
                d="M 24 200 A 176 44 0 0 1 376 200"
                stroke="rgba(56,189,248,0.24)"
                strokeWidth="1.1"
                strokeDasharray="4 11"
              />
              <circle cx="84" cy="172" r="2.8" fill="#38BDF8" />
              <circle cx="322" cy="174" r="2.2" fill="#E879F9" />
            </g>

            {/* Inner Soft Radial Corona */}
            <circle cx="200" cy="200" r="142" fill={`url(#${starCoronaGrad})`} opacity="0.92" />

            {/* Subtle Radial Coronal Streamers & Anamorphic Light Rays */}
            <g opacity="0.52">
              <line x1="16" y1="200" x2="384" y2="200" stroke="#FFFBEB" strokeWidth="1" strokeOpacity="0.38" />
              <line x1="200" y1="30" x2="200" y2="370" stroke="#BAE6FD" strokeWidth="0.9" strokeOpacity="0.32" />
              <line x1="88" y1="122" x2="312" y2="278" stroke="#FDE68A" strokeWidth="0.8" strokeOpacity="0.22" />
              <line x1="88" y1="278" x2="312" y2="122" stroke="#C4B5FD" strokeWidth="0.8" strokeOpacity="0.22" />
            </g>

            {/* Magnetic Solar Prominences Anchored Deep Within the Chromosphere (Connected Roots) */}
            <g
              className={!shouldReduceMotion ? "animate-prominence-shimmer" : undefined}
              style={{ transformOrigin: "200px 200px" }}
            >
              {/* North-West Solar Arch Prominence */}
              <path
                d="M 148 182 C 110 138, 152 102, 184 146"
                stroke="#FB923C"
                strokeWidth="5"
                strokeOpacity="0.55"
                strokeLinecap="round"
                filter={`url(#${mediumBlurId})`}
              />
              <path
                d="M 148 182 C 110 138, 152 102, 184 146"
                stroke="#FEF08A"
                strokeWidth="1.5"
                strokeOpacity="0.85"
                strokeLinecap="round"
              />
              {/* North-East Coronal Plume Arch */}
              <path
                d="M 242 156 C 276 122, 294 176, 256 206"
                stroke="#F59E0B"
                strokeWidth="4.2"
                strokeOpacity="0.52"
                strokeLinecap="round"
                filter={`url(#${mediumBlurId})`}
              />
              <path
                d="M 242 156 C 276 122, 294 176, 256 206"
                stroke="#FDE68A"
                strokeWidth="1.2"
                strokeOpacity="0.78"
                strokeLinecap="round"
              />
              {/* South-South-West Magnetic Loop */}
              <path
                d="M 226 250 C 242 284, 184 290, 174 252"
                stroke="#E879F9"
                strokeWidth="3.8"
                strokeOpacity="0.46"
                strokeLinecap="round"
                filter={`url(#${mediumBlurId})`}
              />
              <path
                d="M 226 250 C 242 284, 184 290, 174 252"
                stroke="#FDBA74"
                strokeWidth="1.1"
                strokeOpacity="0.72"
                strokeLinecap="round"
              />
            </g>

            {/* Newborn Star Photosphere: Granulation, Limb Darkening & Feathered Chromosphere */}
            <g
              className={!shouldReduceMotion ? "animate-star-breathe" : undefined}
              style={{ transformOrigin: "200px 200px" }}
            >
              {/* Outer Glowing Chromosphere Envelope */}
              <circle
                cx="200"
                cy="200"
                r="67"
                fill={`url(#${starPhotosphereGrad})`}
                filter={`url(#${softBlurId})`}
                opacity="0.82"
              />
              {/* Primary Photosphere Core */}
              <circle cx="200" cy="200" r="60" fill={`url(#${starPhotosphereGrad})`} />

              {/* Procedural Solar Granulation & Surface Temperature Contrast */}
              <g clipPath={`url(#${globeClipId})`}>
                <circle
                  cx="200"
                  cy="200"
                  r="60"
                  fill={`url(#${starLimbWarmGrad})`}
                  opacity="0.62"
                />
                <circle
                  cx="200"
                  cy="200"
                  r="60"
                  fill="#FFFBEB"
                  filter={`url(#${granuleFilterId})`}
                  opacity="0.78"
                />
                {/* Slow Rotating Magnetic Active Regions / Convective Plages */}
                <g
                  filter={`url(#${mediumBlurId})`}
                  className={!shouldReduceMotion ? "animate-orbit-slow" : undefined}
                  style={{ transformOrigin: "200px 200px", animationDuration: "38s" }}
                  opacity="0.42"
                >
                  <path d="M 164 176 Q 186 162 204 182" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
                  <circle cx="222" cy="214" r="9" fill="#9A3412" />
                  <circle cx="176" cy="222" r="7" fill="#C2410C" />
                  <path d="M 206 168 Q 226 178 232 196" stroke="#FEF9C3" strokeWidth="5" strokeLinecap="round" />
                </g>
              </g>

              {/* Incandescent Core Glow Peak */}
              <circle
                cx="196"
                cy="196"
                r="26"
                fill="#FFFFFF"
                opacity="0.72"
                filter={`url(#${softBlurId})`}
              />
            </g>

            {/* Subtle Front Ecliptic Ring Trace & Orbital Planet Tracer */}
            <g transform="rotate(-14 200 200)">
              <path
                d="M 24 200 A 176 44 0 0 0 376 200"
                stroke="rgba(224,242,254,0.3)"
                strokeWidth="1.1"
                strokeDasharray="6 12"
                className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
              />
              <circle cx="244" cy="242" r="3.2" fill="#38BDF8" />
              <circle cx="244" cy="242" r="7" fill="#38BDF8" fillOpacity="0.22" />
            </g>
          </g>
        )}
      </svg>

      {/* ========== SUBTLE MINIMAL INSTRUMENT MARKERS ON HOMEPAGE HERO (Zero Heavy Box Pills) ========== */}
      {interactive && (
        <div className="pointer-events-none absolute inset-0 z-20">
          {/* Central Core Focal Target */}
          <button
            type="button"
            onClick={triggerCorePulse}
            aria-pressed={activeFeature === "core"}
            aria-label="Inspect central stellar formation region"
            className="pointer-events-auto focus-ring-nebula absolute left-1/2 top-1/2 flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full cursor-pointer"
          >
            <span className="sr-only">Inspect Core</span>
          </button>

          {/* Minimal Hairline Node — Accretion Disk / Ecliptic Belt */}
          {(isCollapse || isProtostar || isStar) && (
            <button
              type="button"
              onClick={() => onSelectFeature?.("disk")}
              aria-pressed={activeFeature === "disk"}
              aria-label="Inspect accretion disk and orbital plane"
              className="pointer-events-auto focus-ring-nebula group absolute left-[12%] top-[63%] flex min-h-11 items-center gap-2 px-1 py-2 text-left cursor-pointer"
            >
              <span
                className={`flex h-2.5 w-2.5 items-center justify-center rounded-full border transition-all duration-300 ${
                  activeFeature === "disk"
                    ? "border-[#FB923C] bg-[#FB923C] shadow-[0_0_12px_#FB923C] scale-110"
                    : "border-[#FB923C]/70 bg-[#FB923C]/25 group-hover:scale-125 group-hover:bg-[#FB923C]"
                }`}
              />
              <span
                aria-hidden="true"
                className={`h-px transition-all duration-300 ${
                  activeFeature === "disk"
                    ? "w-7 bg-[#FB923C]/85"
                    : "w-4 bg-white/30 group-hover:w-7 group-hover:bg-[#FB923C]/80"
                }`}
              />
              <span
                className={`font-mono text-[9.5px] uppercase tracking-[0.16em] transition-opacity duration-300 ${
                  activeFeature === "disk"
                    ? "text-[#FDBA74] opacity-100"
                    : "text-[#CBD5E1]/70 opacity-65 group-hover:opacity-100 group-hover:text-white"
                }`}
              >
                {isStar ? "Orbital Plane" : "Accretion Disk"}
              </span>
            </button>
          )}

          {/* Minimal Hairline Node — Polar Bipolar Jets */}
          {isProtostar && (
            <button
              type="button"
              onClick={() => onSelectFeature?.("jets")}
              aria-pressed={activeFeature === "jets"}
              aria-label="Inspect protostellar bipolar axial jets"
              className="pointer-events-auto focus-ring-nebula group absolute right-[12%] top-[15%] flex min-h-11 items-center gap-2 px-1 py-2 cursor-pointer"
            >
              <span
                className={`font-mono text-[9.5px] uppercase tracking-[0.16em] transition-opacity duration-300 ${
                  activeFeature === "jets"
                    ? "text-[#BAE6FD] opacity-100"
                    : "text-[#CBD5E1]/70 opacity-65 group-hover:opacity-100 group-hover:text-white"
                }`}
              >
                Bipolar Jets
              </span>
              <span
                aria-hidden="true"
                className={`h-px transition-all duration-300 ${
                  activeFeature === "jets"
                    ? "w-7 bg-[#38BDF8]/85"
                    : "w-4 bg-white/30 group-hover:w-7 group-hover:bg-[#38BDF8]/80"
                }`}
              />
              <span
                className={`h-2.5 w-2.5 rounded-full border transition-all duration-300 ${
                  activeFeature === "jets"
                    ? "border-[#38BDF8] bg-[#38BDF8] shadow-[0_0_12px_#38BDF8] scale-110"
                    : "border-[#38BDF8]/70 bg-[#38BDF8]/25 group-hover:scale-125 group-hover:bg-[#38BDF8]"
                }`}
              />
            </button>
          )}

          {/* Minimal Hairline Node — Magnetic Solar Prominence */}
          {isStar && (
            <button
              type="button"
              onClick={() => onSelectFeature?.("prominence")}
              aria-pressed={activeFeature === "prominence"}
              aria-label="Inspect magnetic solar prominences"
              className="pointer-events-auto focus-ring-nebula group absolute right-[10%] top-[23%] flex min-h-11 items-center gap-2 px-1 py-2 cursor-pointer"
            >
              <span
                className={`font-mono text-[9.5px] uppercase tracking-[0.16em] transition-opacity duration-300 ${
                  activeFeature === "prominence"
                    ? "text-[#FEF08A] opacity-100"
                    : "text-[#CBD5E1]/70 opacity-65 group-hover:opacity-100 group-hover:text-white"
                }`}
              >
                Prominences
              </span>
              <span
                aria-hidden="true"
                className={`h-px transition-all duration-300 ${
                  activeFeature === "prominence"
                    ? "w-7 bg-[#FDE047]/85"
                    : "w-4 bg-white/30 group-hover:w-7 group-hover:bg-[#FDE047]/80"
                }`}
              />
              <span
                className={`h-2.5 w-2.5 rounded-full border transition-all duration-300 ${
                  activeFeature === "prominence"
                    ? "border-[#FDE047] bg-[#FDE047] shadow-[0_0_12px_#FDE047] scale-110"
                    : "border-[#FDE047]/70 bg-[#FDE047]/25 group-hover:scale-125 group-hover:bg-[#FDE047]"
                }`}
              />
            </button>
          )}

          {/* Minimal Hairline Node — Molecular Cloud */}
          {isNursery && (
            <button
              type="button"
              onClick={() => onSelectFeature?.("cloud")}
              aria-pressed={activeFeature === "cloud"}
              aria-label="Inspect dense molecular cloud pockets"
              className="pointer-events-auto focus-ring-nebula group absolute left-[12%] top-[21%] flex min-h-11 items-center gap-2 px-1 py-2 cursor-pointer"
            >
              <span
                className={`h-2.5 w-2.5 rounded-full border transition-all duration-300 ${
                  activeFeature === "cloud"
                    ? "border-[#A855F7] bg-[#A855F7] shadow-[0_0_12px_#A855F7] scale-110"
                    : "border-[#A855F7]/70 bg-[#A855F7]/25 group-hover:scale-125 group-hover:bg-[#A855F7]"
                }`}
              />
              <span
                aria-hidden="true"
                className={`h-px transition-all duration-300 ${
                  activeFeature === "cloud"
                    ? "w-7 bg-[#A855F7]/85"
                    : "w-4 bg-white/30 group-hover:w-7 group-hover:bg-[#A855F7]/80"
                }`}
              />
              <span
                className={`font-mono text-[9.5px] uppercase tracking-[0.16em] transition-opacity duration-300 ${
                  activeFeature === "cloud"
                    ? "text-[#DDD6FE] opacity-100"
                    : "text-[#CBD5E1]/70 opacity-65 group-hover:opacity-100 group-hover:text-white"
                }`}
              >
                Molecular Cloud
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
