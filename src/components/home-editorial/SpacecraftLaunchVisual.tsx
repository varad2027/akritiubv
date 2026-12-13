"use client";

import { useId, type MouseEvent } from "react";
import { useUniverse } from "@/components/cosmic/UniverseContext";

export type LaunchVisualPhase =
  | "pad"
  | "charging"
  | "ignition"
  | "liftoff"
  | "atmospheric"
  | "orbit";

interface SpacecraftLaunchVisualProps {
  phase: LaunchVisualPhase;
  /** Normalized 0..1 ignition charge while holding HOLD TO IGNITE */
  charge: number;
  shouldReduceMotion: boolean;
  /** Callback when the hidden EVA Astronaut on the gantry is spotted */
  onSpotAstronaut?: () => void;
  astronautSpotted?: boolean;
  className?: string;
}

/**
 * Multi-layered interactive AKRITI-IV Launch Vehicle & Gantry Complex.
 * Evolves cleanly across:
 * - `pad` / `charging`: Docked vertically on cantilevered gantry with articulating
 *   umbilical clamps, pad searchlights, cryo venting mist, and an optional hidden
 *   gantry EVA astronaut easter egg.
 * - `liftoff`: Clamps released, triple bell nozzles erupting in white-amber-violet
 *   supersonic mach diamonds while the craft lifts skyward.
 * - `orbit`: Tilted cruising orbital motif glowing softly along a cyan ion wake
 *   beside the Nebula Genesis star.
 */
export function SpacecraftLaunchVisual({
  phase,
  charge,
  shouldReduceMotion,
  onSpotAstronaut,
  astronautSpotted = false,
  className = "",
}: SpacecraftLaunchVisualProps) {
  const { emitCosmicPulse, recordSecretDiscovery } = useUniverse();
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const shipHullGrad = `ship-hull-${rawUid}`;
  const shipFairingGrad = `ship-fairing-${rawUid}`;
  const gantryMetalGrad = `gantry-metal-${rawUid}`;
  const floodlightGrad = `floodlight-${rawUid}`;
  const plumeOuterGrad = `plume-outer-${rawUid}`;
  const plumeCoreGrad = `plume-core-${rawUid}`;
  const deckBlastGrad = `deck-blast-${rawUid}`;

  const clampedCharge = Math.max(0, Math.min(1, charge));
  const isCharging = phase === "charging";
  const isIgnition = phase === "ignition";
  const isLiftoff = phase === "liftoff";
  const isAtmospheric = phase === "atmospheric";
  const isOrbit = phase === "orbit";

  // Hold-down clamps release cleanly during ignition -> liftoff transition
  const clampOpenDeg =
    isLiftoff || isAtmospheric
      ? 48
      : isIgnition
        ? 28
        : isCharging && clampedCharge > 0.45
          ? ((clampedCharge - 0.45) / 0.55) * 20
          : 0;

  // Engine glow intensity ramps from standby -> charging -> full hold-down ignition blast -> liftoff -> atmospheric
  const thrustPower = isLiftoff || isAtmospheric
    ? 1
    : isIgnition
      ? 0.98
      : isCharging
        ? 0.14 + clampedCharge * 0.78
        : isOrbit
          ? 0.42
          : 0.08;

  // High-frequency engine tremor during charging (pure prop calculation) or ignition CSS class
  const microVibration =
    !shouldReduceMotion && isCharging && clampedCharge > 0.15
      ? Math.sin(clampedCharge * 94) * (0.4 + clampedCharge * 2.4)
      : 0;

  const handleAstronautClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    emitCosmicPulse({
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#38BDF8",
      kind: "flare",
    });
    recordSecretDiscovery(
      "pad-astronaut-spotted",
      "EVA Specialist Located",
      "Gantry EVA specialist acknowledged mission telemetry before liftoff.",
      "#38BDF8",
      { silent: true },
    );
    onSpotAstronaut?.();
  };

  return (
    <div
      className={`relative select-none ${
        !shouldReduceMotion && isIgnition ? "animate-engine-rumble" : ""
      } ${className}`}
      style={{
        transform:
          microVibration !== 0
            ? `translate3d(${microVibration.toFixed(2)}px, ${(-Math.abs(microVibration) * 0.5).toFixed(2)}px, 0)`
            : undefined,
      }}
    >
      {/* Dynamic Launch Floodlights & Under-Nozzle Trench Bloom (Pad + Charging + Ignition + Liftoff) */}
      {!isOrbit && !isAtmospheric && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[-20%] bottom-1 mx-auto h-72 rounded-full blur-3xl transition-opacity duration-200"
          style={{
            opacity: isLiftoff || isIgnition ? 1 : 0.24 + clampedCharge * 0.72,
            background: isLiftoff || isIgnition
              ? "radial-gradient(ellipse 85% 70% at 52% 68%, rgba(255,254,244,0.96) 0%, rgba(249,115,22,0.85) 26%, rgba(56,189,248,0.48) 52%, rgba(168,85,247,0.34) 70%, transparent 86%)"
              : "radial-gradient(ellipse 72% 62% at 54% 78%, rgba(251,146,60,0.48) 0%, rgba(56,189,248,0.28) 44%, transparent 76%)",
          }}
        />
      )}

      {/* Multi-Stage Ignition White-Hot Flash & Staggered Concentric Shockwaves */}
      {isIgnition && !shouldReduceMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex items-end justify-center overflow-visible pb-12"
        >
          {/* Peak white-hot core detonation */}
          <span
            className="animate-pad-flash absolute bottom-8 h-64 w-64 rounded-full blur-2xl mix-blend-screen"
            style={{
              background:
                "radial-gradient(circle, rgba(255,255,255,0.98) 0%, rgba(254,243,199,0.86) 28%, rgba(249,115,22,0.62) 54%, rgba(56,189,248,0.32) 76%, transparent 90%)",
            }}
          />
          {/* Inner diffused thermal shockwave halo (blurred, never a crisp thin outline) */}
          <span
            className="animate-blast-shockwave absolute bottom-4 h-52 w-52 rounded-full blur-[2px]"
            style={{
              background:
                "radial-gradient(circle, transparent 58%, rgba(255,247,237,0.72) 76%, rgba(251,146,60,0.52) 88%, transparent 100%)",
            }}
          />
          {/* Staggered outer atmospheric compression wave */}
          <span
            className="animate-blast-shockwave absolute bottom-4 h-56 w-56 rounded-full blur-[3px]"
            style={{
              animationDelay: "130ms",
              background:
                "radial-gradient(circle, transparent 64%, rgba(56,189,248,0.46) 80%, rgba(168,85,247,0.36) 92%, transparent 100%)",
            }}
          />
          {/* Horizontal trench deflection shockwave across the launch apron */}
          <span
            className="animate-blast-shockwave-ground absolute bottom-3 h-20 w-64 rounded-full blur-md"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(255,251,235,0.88) 0%, rgba(249,115,22,0.58) 52%, transparent 88%)",
            }}
          />
        </div>
      )}

      {/* Dense Multi-Layer Volumetric Lateral Smoke & Exhaust Billows */}
      {(isIgnition || isLiftoff) && !shouldReduceMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-[-16%] bottom-3 z-10 flex items-center justify-center overflow-visible"
        >
          <span
            className="animate-smoke-left absolute bottom-0 h-20 w-36 rounded-full blur-lg"
            style={{
              background:
                "radial-gradient(circle, rgba(255,251,235,0.88) 0%, rgba(251,146,60,0.58) 42%, rgba(148,163,184,0.28) 72%, transparent 92%)",
            }}
          />
          <span
            className="animate-smoke-left absolute bottom-2 h-24 w-44 rounded-full blur-xl"
            style={{
              animationDelay: "0.28s",
              background:
                "radial-gradient(circle, rgba(226,232,240,0.66) 0%, rgba(56,189,248,0.28) 54%, transparent 90%)",
            }}
          />
          <span
            className="animate-smoke-left absolute bottom-4 h-28 w-44 rounded-full blur-2xl"
            style={{
              animationDelay: "0.56s",
              background:
                "radial-gradient(circle, rgba(249,115,22,0.42) 0%, rgba(168,85,247,0.2) 55%, transparent 90%)",
            }}
          />
          <span
            className="animate-smoke-right absolute bottom-0 h-20 w-36 rounded-full blur-lg"
            style={{
              background:
                "radial-gradient(circle, rgba(255,251,235,0.88) 0%, rgba(249,115,22,0.58) 42%, rgba(168,85,247,0.28) 72%, transparent 92%)",
            }}
          />
          <span
            className="animate-smoke-right absolute bottom-2 h-24 w-44 rounded-full blur-xl"
            style={{
              animationDelay: "0.32s",
              background:
                "radial-gradient(circle, rgba(226,232,240,0.66) 0%, rgba(168,85,247,0.28) 54%, transparent 90%)",
            }}
          />
          <span
            className="animate-smoke-right absolute bottom-4 h-28 w-44 rounded-full blur-2xl"
            style={{
              animationDelay: "0.6s",
              background:
                "radial-gradient(circle, rgba(251,146,60,0.42) 0%, rgba(56,189,248,0.22) 55%, transparent 90%)",
            }}
          />
        </div>
      )}

      {/* Cryo Atmospheric Vapor Streams billowing horizontally at deck level */}
      {(phase === "pad" || phase === "charging") && !shouldReduceMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 left-[26%] z-10 h-16 w-40 overflow-visible"
        >
          <span
            className="animate-cryo-vent absolute bottom-0 left-8 h-6 w-16 rounded-full blur-md"
            style={{
              background:
                "radial-gradient(circle, rgba(224,242,254,0.46), rgba(56,189,248,0.12) 60%, transparent 80%)",
            }}
          />
          <span
            className="animate-cryo-vent absolute bottom-1 left-20 h-7 w-20 rounded-full blur-lg"
            style={{
              animationDelay: "1.9s",
              background:
                "radial-gradient(circle, rgba(248,250,252,0.34), rgba(168,85,247,0.12) 60%, transparent 80%)",
            }}
          />
        </div>
      )}

      {/* Hidden Easter Egg: EVA Astronaut on Gantry Catwalk */}
      {!isOrbit && !isLiftoff && !isAtmospheric && (
        <button
          type="button"
          onClick={handleAstronautClick}
          aria-pressed={astronautSpotted}
          aria-label="Inspect tiny EVA astronaut stationed on launch gantry catwalk"
          title="EVA Gantry Inspection"
          className={`focus-ring-nebula group absolute left-[18%] top-[28.5%] z-30 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-transform duration-300 cursor-pointer ${
            astronautSpotted ? "scale-110" : "hover:scale-110"
          }`}
        >
          <span
            aria-hidden="true"
            className={`flex h-4 w-4 items-center justify-center rounded-full border transition-all duration-500 ${
              astronautSpotted
                ? "border-[#38BDF8] bg-[#38BDF8]/30 shadow-[0_0_14px_rgba(56,189,248,0.85)]"
                : "border-white/25 bg-[#0B1224]/80 group-hover:border-[#38BDF8]/75"
            }`}
          >
            {/* Tiny stylized visor helmet */}
            <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none">
              <circle cx="8" cy="5.5" r="2.7" fill="#E2E8F0" />
              <rect x="6.3" y="4.5" width="3.4" height="1.8" rx="0.9" fill="#38BDF8" />
              <path
                d="M5.2 9C5.2 8.2 6.2 7.8 8 7.8C9.8 7.8 10.8 8.2 10.8 9L11.2 13H4.8L5.2 9Z"
                fill="#CBD5E1"
              />
            </svg>
          </span>
        </button>
      )}

      {/* High-Craft Vector Spacecraft + Futuristic Launch Gantry Complex */}
      <svg
        viewBox="0 0 360 440"
        fill="none"
        aria-hidden="true"
        className={`relative z-20 h-full w-full overflow-visible ${
          isOrbit ? "animate-orbital-craft" : ""
        }`}
      >
        <defs>
          {/* Metallic Fuselage Rim Shading */}
          <linearGradient id={shipHullGrad} x1="160" y1="60" x2="232" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#94A3B8" />
            <stop offset="28%" stopColor="#F8FAFC" />
            <stop offset="56%" stopColor="#CBD5E1" />
            <stop offset="85%" stopColor="#475569" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>

          <linearGradient id={shipFairingGrad} x1="168" y1="54" x2="224" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#CBD5E1" />
            <stop offset="32%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          <linearGradient id={gantryMetalGrad} x1="56" y1="90" x2="112" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="55%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>

          <linearGradient id={floodlightGrad} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.42" />
            <stop offset="55%" stopColor="#A855F7" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={plumeOuterGrad} x1="196" y1="306" x2="196" y2="438" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.98" />
            <stop offset="26%" stopColor="#FB923C" stopOpacity="0.88" />
            <stop offset="65%" stopColor="#A855F7" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
          </linearGradient>

          <linearGradient id={plumeCoreGrad} x1="196" y1="306" x2="196" y2="412" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="48%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#F97316" stopOpacity="0" />
          </linearGradient>

          <radialGradient id={deckBlastGrad} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFBEB" stopOpacity="0.95" />
            <stop offset="34%" stopColor="#F97316" stopOpacity="0.72" />
            <stop offset="72%" stopColor="#38BDF8" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#05070E" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={`${deckBlastGrad}-horizon`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#080D1D" stopOpacity="0.96" />
            <stop offset="65%" stopColor="#050812" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#03050C" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* ========== LAUNCH COMPLEX ARCHITECTURE (Fades & drops swiftly for Liftoff -> cleared in Atmosphere/Orbit) ========== */}
        <g
          className="transition-all duration-1000 ease-in"
          style={{
            opacity: isOrbit || isAtmospheric ? 0 : isLiftoff ? 0.08 : 1,
            transform: isOrbit || isAtmospheric
              ? "translateY(340px)"
              : isLiftoff
                ? "translateY(260px)"
                : "translateY(0px)",
          }}
        >
          {/* Seamless Gradient-Fading Launch Horizon Deck (top ridge glow, zero sharp side/bottom edges) */}
          <path
            d="M -220 390 Q 180 356 580 390 L 580 470 L -220 470 Z"
            fill={`url(#${deckBlastGrad}-horizon)`}
          />
          <path
            d="M -220 390 Q 180 356 580 390"
            fill="none"
            stroke="rgba(56,189,248,0.28)"
            strokeWidth="1.2"
          />
          {/* Perimeter Lightning Arrestor Mast (Right) */}
          <g stroke="rgba(148,163,184,0.28)" strokeWidth="1">
            <line x1="308" y1="368" x2="314" y2="148" />
            <line x1="322" y1="368" x2="314" y2="148" />
            <circle cx="314" cy="146" r="2.2" fill={isCharging || isIgnition ? "#F97316" : "#38BDF8"} />
          </g>

          {/* Volumetric Searchlight Beams Sweeping Rocket Hull */}
          <g style={{ opacity: 0.28 + clampedCharge * 0.65 }}>
            <polygon points="56,368 182,126 206,126 88,368" fill={`url(#${floodlightGrad})`} />
            <polygon points="312,368 208,144 226,144 334,368" fill={`url(#${floodlightGrad})`} />
          </g>

          {/* Left Cantilevered Gantry Tower */}
          <rect
            x="58"
            y="84"
            width="42"
            height="282"
            fill={`url(#${gantryMetalGrad})`}
            stroke="rgba(148,163,184,0.34)"
            strokeWidth="1"
          />
          {/* Tower Diagonal Cross-Braces with Dynamic Engine Bounce Lighting */}
          {[96, 134, 172, 210, 248, 286, 324].map((yPos) => (
            <g
              key={yPos}
              stroke={
                isIgnition || isLiftoff
                  ? yPos >= 248
                    ? "rgba(251,146,60,0.72)"
                    : "rgba(56,189,248,0.48)"
                  : "rgba(148,163,184,0.26)"
              }
              strokeWidth="0.9"
            >
              <line x1="60" y1={yPos} x2="98" y2={yPos + 34} />
              <line x1="98" y1={yPos} x2="60" y2={yPos + 34} />
              <line x1="56" y1={yPos} x2="104" y2={yPos} strokeOpacity="0.45" />
            </g>
          ))}
          {/* Tower Lighting Spire + Beacon */}
          <line x1="79" y1="54" x2="79" y2="84" stroke="#64748B" strokeWidth="1.5" />
          <circle
            cx="79"
            cy="52"
            r={isCharging ? 4.2 : 3}
            fill={isCharging ? "#F97316" : "#38BDF8"}
          />
          <circle
            cx="79"
            cy="52"
            r="10"
            fill={isCharging ? "rgba(249,115,22,0.35)" : "rgba(56,189,248,0.22)"}
          />

          {/* EVA Observation Catwalk Bridge */}
          <rect x="44" y="132" width="66" height="4" rx="1.5" fill="#475569" />
          <line x1="44" y1="125" x2="110" y2="125" stroke="rgba(148,163,184,0.45)" strokeWidth="0.8" />

          {/* Articulated Umbilical Arms Connecting Gantry -> Spacecraft */}
          <g
            style={{
              transform: `rotate(${-clampOpenDeg}deg)`,
              transformOrigin: "100px 136px",
              transition: "transform 160ms ease-out",
            }}
          >
            <path
              d="M 100 134 L 166 138 L 166 144 L 100 142 Z"
              fill="#475569"
              stroke="rgba(56,189,248,0.45)"
              strokeWidth="0.9"
            />
            <circle cx="164" cy="141" r="2.2" fill={clampOpenDeg > 5 ? "#F97316" : "#38BDF8"} />
          </g>

          <g
            style={{
              transform: `rotate(${clampOpenDeg * 0.9}deg)`,
              transformOrigin: "100px 218px",
              transition: "transform 160ms ease-out",
            }}
          >
            <path
              d="M 100 214 L 164 218 L 164 224 L 100 222 Z"
              fill="#334155"
              stroke="rgba(168,85,247,0.4)"
              strokeWidth="0.9"
            />
            <circle cx="162" cy="221" r="2.2" fill={clampOpenDeg > 5 ? "#F97316" : "#A855F7"} />
          </g>

          {/* Heavy Launch Pad Apron & Exhaust Flame Trench */}
          <path
            d="M 38 366 L 322 366 L 336 392 L 24 392 Z"
            fill="#0F172A"
            stroke="rgba(148,163,184,0.35)"
            strokeWidth="1.2"
          />
          <path
            d="M 122 366 L 270 366 L 254 386 L 138 386 Z"
            fill="#04060E"
            stroke={isCharging || isLiftoff ? "rgba(249,115,22,0.75)" : "rgba(56,189,248,0.28)"}
            strokeWidth="1"
          />
          {/* Pad Hold-Down Clamps */}
          <path
            d="M 148 366 L 160 330 L 172 330 L 164 366 Z"
            fill="#475569"
            style={{
              transform: `rotate(${-clampOpenDeg * 0.75}deg)`,
              transformOrigin: "154px 364px",
              transition: "transform 180ms ease-out",
            }}
          />
          <path
            d="M 244 366 L 232 330 L 220 330 L 228 366 Z"
            fill="#475569"
            style={{
              transform: `rotate(${clampOpenDeg * 0.75}deg)`,
              transformOrigin: "238px 364px",
              transition: "transform 180ms ease-out",
            }}
          />

          {/* Launch Deck Blast Reflection Disc */}
          <ellipse
            cx="196"
            cy="374"
            rx={44 + thrustPower * 64}
            ry={10 + thrustPower * 16}
            fill={`url(#${deckBlastGrad})`}
            style={{ opacity: thrustPower }}
          />
        </g>

        {/* ========== AKRITI-IV MULTI-STAGE SPACECRAFT ========== */}
        <g
          className={`transition-transform duration-700 ${
            !shouldReduceMotion && (isIgnition || isLiftoff) ? "animate-heat-shimmer" : ""
          }`}
          style={{
            transform: isLiftoff
              ? "translateY(-22px)"
              : isAtmospheric
                ? "translateY(-10px) rotate(-9deg)"
                : "translateY(0px)",
            transformOrigin: "196px 200px",
          }}
        >
          {/* Atmospheric Mach Compression Cone During Stratospheric Ascent */}
          {isAtmospheric && !shouldReduceMotion && (
            <path
              d="M 122 146 Q 196 4 270 146"
              fill="none"
              stroke="#38BDF8"
              strokeOpacity="0.62"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          )}

          {/* Supersonic Plume & Engine Exhaust Ignition (Pad Charge -> Ignition -> Liftoff -> Atmospheric -> Orbit Ion Wake) */}
          <g
            className={!shouldReduceMotion && (isCharging || isIgnition || isLiftoff || isAtmospheric) ? "animate-plume-flicker" : undefined}
            style={{
              opacity: isOrbit ? 0.62 : thrustPower,
              transform: `scaleY(${(isLiftoff || isAtmospheric ? 1.85 : isIgnition ? 1.56 : 0.45 + thrustPower * 0.78).toFixed(2)}) scaleX(${(isIgnition ? 1.26 : isAtmospheric ? 1.08 : 0.72 + thrustPower * 0.35).toFixed(2)})`,
              transformOrigin: "196px 310px",
            }}
          >
            {/* Outer Volumetric Rocket Plume */}
            <path
              d="M 176 310 Q 158 372 196 442 Q 234 372 216 310 Z"
              fill={`url(#${plumeOuterGrad})`}
            />
            {/* Inner Mach Diamond Plasma Core */}
            <path
              d="M 186 310 Q 178 354 196 408 Q 214 354 206 310 Z"
              fill={`url(#${plumeCoreGrad})`}
            />
            {/* Shock Diamonds on High Thrust */}
            {thrustPower > 0.45 && (
              <>
                <polygon points="196,320 202,334 196,348 190,334" fill="#FFFFFF" fillOpacity="0.9" />
                <polygon points="196,352 200,364 196,376 192,364" fill="#FEF08A" fillOpacity="0.72" />
              </>
            )}
          </g>

          {/* Left & Right Delta Stabilizer Booster Fins */}
          <path
            d="M 168 242 L 136 308 L 168 302 Z"
            fill="#1E293B"
            stroke="rgba(56,189,248,0.45)"
            strokeWidth="1.1"
          />
          <path
            d="M 224 242 L 256 308 L 224 302 Z"
            fill="#0F172A"
            stroke="rgba(168,85,247,0.45)"
            strokeWidth="1.1"
          />
          {/* Wingtip Nav Strobes */}
          <circle cx="139" cy="306" r="2.1" fill="#38BDF8" />
          <circle cx="253" cy="306" r="2.1" fill="#F97316" />

          {/* Main Fuselage Tank Cylinder */}
          <path
            d="M 168 118 L 168 298 L 224 298 L 224 118 Z"
            fill={`url(#${shipHullGrad})`}
            stroke="rgba(226,232,240,0.28)"
            strokeWidth="0.9"
          />

          {/* Aerodynamic Ogive Nosecone Fairing */}
          <path
            d="M 196 34 C 180 62 169 90 168 118 L 224 118 C 223 90 212 62 196 34 Z"
            fill={`url(#${shipFairingGrad})`}
          />

          {/* Nosecone Thermal Cap & Spire Sensor */}
          <path d="M 196 34 C 191 44 186 54 184 62 L 208 62 C 206 54 201 44 196 34 Z" fill="#1E293B" />
          <line x1="196" y1="20" x2="196" y2="35" stroke="#E2E8F0" strokeWidth="1.5" />
          <circle cx="196" cy="19" r="1.8" fill="#38BDF8" />

          {/* Illuminated Spectral Interstage & Avionics Spine */}
          <rect x="168" y="116" width="56" height="5" fill="#0F172A" />
          <rect
            x="168"
            y="117.5"
            width="56"
            height="2"
            fill={isCharging || isLiftoff ? "#F97316" : "#38BDF8"}
            fillOpacity={0.7 + thrustPower * 0.3}
          />
          <rect x="168" y="176" width="56" height="3.5" fill="#1E293B" />
          <rect x="168" y="240" width="56" height="4" fill="#0F172A" />

          {/* Glowing Spine Conduit down Centerline */}
          <line
            x1="196"
            y1="122"
            x2="196"
            y2="292"
            stroke={isCharging || isLiftoff ? "#FB923C" : "#38BDF8"}
            strokeOpacity={0.35 + thrustPower * 0.55}
            strokeWidth="2"
          />

          {/* Stylized Porches / Avionics Sensor Viewport + Micro Badge "AKRITI" */}
          <circle
            cx="196"
            cy="148"
            r="6.5"
            fill="#070B16"
            stroke="#38BDF8"
            strokeOpacity="0.85"
            strokeWidth="1.2"
          />
          <circle cx="196" cy="148" r="3.2" fill="#38BDF8" fillOpacity={0.55 + thrustPower * 0.45} />

          {/* Engine Skirt Heat Shield & Clustered Nozzle Bells */}
          <path d="M 166 294 L 226 294 L 220 304 L 172 304 Z" fill="#1E293B" />
          {/* Left Auxiliary Nozzle */}
          <path d="M 174 304 L 185 304 L 188 315 L 171 315 Z" fill="#334155" stroke="#64748B" strokeWidth="0.7" />
          {/* Right Auxiliary Nozzle */}
          <path d="M 207 304 L 218 304 L 221 315 L 204 315 Z" fill="#334155" stroke="#64748B" strokeWidth="0.7" />
          {/* Central Main Engine Bell */}
          <path d="M 188 302 L 204 302 L 209 318 L 183 318 Z" fill="#475569" stroke="#94A3B8" strokeWidth="0.9" />
          {/* glowing chamber throat */}
          <ellipse
            cx="196"
            cy="318"
            rx="11"
            ry="2.5"
            fill={isCharging || isLiftoff ? "#FFFBEB" : "#38BDF8"}
            fillOpacity={0.35 + thrustPower * 0.65}
          />
        </g>
      </svg>
    </div>
  );
}
