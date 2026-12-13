"use client";

import { useId, useState, type MouseEvent } from "react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { useSafeReducedMotion } from "@/components/motion/CosmicReveal";

/**
 * Multi-layered GPU-composited living celestial system behind Hero:
 * - Prominent ringed exoplanet with dual independent orbiting moons
 * - Secondary distant crescent planetoid balancing upper-center horizon
 * - Sweeping elliptical orbital trajectories across depth layers
 * - Passing reconnaissance spacecraft with optional discovery transponder
 */
export function LivingCelestialField() {
  const shouldReduceMotion = useSafeReducedMotion();
  const { emitCosmicPulse, recordSecretDiscovery } = useUniverse();
  const rawUid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const planetGradId = `living-planet-${rawUid}`;
  const crescentGradId = `living-crescent-${rawUid}`;
  const ringGradId = `living-ring-${rawUid}`;
  const [probeLocked, setProbeLocked] = useState(false);

  const handleProbePing = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setProbeLocked(true);
    emitCosmicPulse({
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#38BDF8",
      kind: "flare",
    });
    recordSecretDiscovery(
      "orbit-probe-ping",
      "Reconnaissance Craft Pinged",
      "Deep-space telemetry transponder on passing AKRITI orbiter acknowledged contact.",
      "#38BDF8",
      { silent: true },
    );
  };

  return (
    <div
      aria-hidden={false}
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Background Sweeping Cosmic Orbital Trajectories Spanning Width */}
      <svg
        viewBox="0 0 1440 760"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-42"
      >
        <path
          d="M -80 560 Q 520 180 1520 320"
          fill="none"
          stroke="rgba(56,189,248,0.24)"
          strokeDasharray="6 10"
          strokeWidth="1.2"
          className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
        />
        <path
          d="M 180 -40 Q 820 440 1480 620"
          fill="none"
          stroke="rgba(168,85,247,0.22)"
          strokeDasharray="4 12"
          strokeWidth="1"
          className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
        />
        {/* Starlight Ecliptic Beam Flowing from Newborn Star Down to Event Worlds */}
        <path
          d="M 1040 360 Q 840 520 710 760"
          fill="none"
          stroke="rgba(253,230,138,0.28)"
          strokeDasharray="5 9"
          strokeWidth="1.3"
          className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
        />
      </svg>

      {/* Secondary Distant Violet-Gold Crescent Planetoid (Left-Mid Horizon Depth) */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute left-[42%] top-[7%] h-16 w-16 opacity-65 lg:h-20 lg:w-20"
      >
        <svg viewBox="0 0 96 96" fill="none" className="h-full w-full overflow-visible">
          <defs>
            <radialGradient id={crescentGradId} cx="28%" cy="28%" r="75%">
              <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.88" />
              <stop offset="44%" stopColor="#A855F7" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#05070E" stopOpacity="0.96" />
            </radialGradient>
          </defs>
          <circle cx="48" cy="48" r="16" fill={`url(#${crescentGradId})`} />
          <g
            className={!shouldReduceMotion ? "animate-orbit-medium" : undefined}
            style={{ transformOrigin: "48px 48px" }}
          >
            <circle cx="48" cy="22" r="2.2" fill="#DDD6FE" />
          </g>
        </svg>
      </div>

      {/* Prominent Ringed Exoplanet & Dual Independent Revolving Moons */}
      <div
        aria-hidden="true"
        className="absolute right-[4%] top-[8%] h-28 w-28 opacity-80 sm:right-[10%] sm:top-[10%] sm:h-40 sm:w-40 md:right-[34%] md:top-[9%] lg:h-48 lg:w-48"
      >
        <svg viewBox="0 0 180 180" fill="none" className="h-full w-full overflow-visible">
          <defs>
            <radialGradient id={planetGradId} cx="32%" cy="30%" r="74%">
              <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.95" />
              <stop offset="38%" stopColor="#3B82F6" stopOpacity="0.58" />
              <stop offset="76%" stopColor="#312E81" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#05070E" stopOpacity="0.98" />
            </radialGradient>
            <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.08" />
              <stop offset="35%" stopColor="#A855F7" stopOpacity="0.62" />
              <stop offset="68%" stopColor="#F97316" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.08" />
            </linearGradient>
          </defs>

          {/* Outer Tilted Ring */}
          <ellipse
            cx="90"
            cy="90"
            rx="70"
            ry="19"
            transform="rotate(-18 90 90)"
            stroke={`url(#${ringGradId})`}
            strokeWidth="3"
            opacity="0.82"
          />
          <ellipse
            cx="90"
            cy="90"
            rx="58"
            ry="14"
            transform="rotate(-18 90 90)"
            stroke="rgba(224,242,254,0.22)"
            strokeWidth="1"
          />

          {/* Exoplanet Sphere */}
          <circle cx="90" cy="90" r="30" fill={`url(#${planetGradId})`} />
          <circle
            cx="90"
            cy="90"
            r="30.5"
            stroke="rgba(186,230,253,0.34)"
            strokeWidth="0.9"
          />

          {/* Outer Prograde Moon Orbit */}
          <g
            className={!shouldReduceMotion ? "animate-orbit-slow" : undefined}
            style={{ transformOrigin: "90px 90px" }}
          >
            <circle cx="158" cy="90" r="3.8" fill="#E0F2FE" />
            <circle cx="158" cy="90" r="8" fill="#38BDF8" fillOpacity="0.24" />
          </g>

          {/* Inner Retrograde Warm Moon Orbit */}
          <g
            className={!shouldReduceMotion ? "animate-orbit-reverse" : undefined}
            style={{ transformOrigin: "90px 90px" }}
          >
            <circle cx="90" cy="40" r="2.6" fill="#FDBA74" />
            <circle cx="90" cy="40" r="6" fill="#F97316" fillOpacity="0.22" />
          </g>
        </svg>
      </div>

      {/* Drifting Asteroid Silhouettes across Layered Depths (Desktop/Tablet) */}
      {!shouldReduceMotion && (
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none"
        >
          <span
            className="animate-asteroid-drift absolute left-[46%] top-[27%] h-3 w-4 rotate-12 rounded-[45%_55%_60%_40%] border border-[#38BDF8]/35 bg-[#1E293B]/80 shadow-[0_0_8px_rgba(56,189,248,0.18)]"
          />
          <span
            className="animate-asteroid-drift absolute left-[53%] bottom-[21%] h-2.5 w-3 -rotate-12 rounded-[50%_40%_55%_45%] border border-[#A855F7]/35 bg-[#1E1B4B]/80"
            style={{ animationDelay: "3.2s", animationDuration: "11.5s" }}
          />
          <span
            className="animate-asteroid-drift absolute right-[9%] bottom-[16%] h-2 w-2.5 rotate-45 rounded-[40%_60%_50%_50%] border border-[#F97316]/30 bg-[#1E293B]/75"
            style={{ animationDelay: "1.5s", animationDuration: "13s" }}
          />
        </div>
      )}

      {/* Passing Reconnaissance Spacecraft Flyby with Optional Transponder Ping */}
      {!shouldReduceMotion && (
        <div
          className="animate-spacecraft-flyby pointer-events-none absolute top-[17%] left-0 z-10 hidden md:block"
        >
          <button
            type="button"
            onClick={handleProbePing}
            aria-pressed={probeLocked}
            aria-label="Ping passing reconnaissance spacecraft in deep space"
            className="pointer-events-auto focus-ring-nebula group flex h-11 w-14 items-center justify-center rounded-full cursor-pointer"
          >
            <svg viewBox="0 0 48 24" fill="none" className="h-5 w-11 overflow-visible">
              <line
                x1="0"
                y1="12"
                x2="18"
                y2="12"
                stroke={probeLocked ? "#F97316" : "#38BDF8"}
                strokeOpacity="0.65"
                strokeWidth="1.5"
                strokeDasharray="3 2"
              />
              <polygon
                points="20,8 38,12 20,16 23,12"
                fill="#F8FAFC"
                stroke={probeLocked ? "#F97316" : "#38BDF8"}
                strokeWidth="0.9"
              />
              <circle
                cx="39"
                cy="12"
                r="2"
                fill={probeLocked ? "#F97316" : "#38BDF8"}
              />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
