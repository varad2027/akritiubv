"use client";

import { useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { EventMotif } from "@/components/events/EventMotif";
import { Reveal, useSafeReducedMotion } from "@/components/motion/CosmicReveal";
import { CONFIRMED_EVENTS } from "@/data/events";
import { FESTIVAL_SCHEDULE } from "@/data/schedule";
import { SITE_INFO } from "@/lib/navigation";
import type { EventMotifId, FestivalEvent } from "@/types/event";

interface WorldOrbitProfile {
  orbitLabel: string;
  sectorTag: string;
  gridSpanClass: string;
  desktopOffset: string;
  sphereSizeClass: string;
  ringTilt: number;
}

const WORLD_PROFILES: Record<EventMotifId, WorldOrbitProfile> = {
  lattice: {
    orbitLabel: "ORBIT I",
    sectorTag: "Matrix Sector · Grid World",
    gridSpanClass: "col-span-1 md:col-span-6 lg:col-span-6",
    desktopOffset: "lg:-translate-y-4 lg:pl-16",
    sphereSizeClass: "h-28 w-28 sm:h-40 sm:w-40 lg:h-48 lg:w-48",
    ringTilt: -16,
  },
  compass: {
    orbitLabel: "ORBIT I",
    sectorTag: "Solar Ridge · Beacon World",
    gridSpanClass: "col-span-1 md:col-span-6 lg:col-span-6",
    desktopOffset: "lg:translate-y-6 lg:pr-16",
    sphereSizeClass: "h-28 w-28 sm:h-40 sm:w-40 lg:h-48 lg:w-48",
    ringTilt: 14,
  },
  hex: {
    orbitLabel: "ORBIT II",
    sectorTag: "Molecular Vault",
    gridSpanClass: "col-span-1 md:col-span-6 lg:col-span-4",
    desktopOffset: "lg:translate-y-9",
    sphereSizeClass: "h-28 w-28 sm:h-38 sm:w-38 lg:h-44 lg:w-44",
    ringTilt: -22,
  },
  flow: {
    orbitLabel: "ORBIT II",
    sectorTag: "Conduit Valley",
    gridSpanClass: "col-span-1 md:col-span-6 lg:col-span-4",
    desktopOffset: "lg:-translate-y-9",
    sphereSizeClass: "h-28 w-28 sm:h-38 sm:w-38 lg:h-46 lg:w-46",
    ringTilt: 11,
  },
  pulse: {
    orbitLabel: "ORBIT II",
    sectorTag: "Harmonic Wave Field",
    gridSpanClass: "col-span-1 md:col-span-6 lg:col-span-4",
    desktopOffset: "lg:translate-y-5",
    sphereSizeClass: "h-28 w-28 sm:h-38 sm:w-38 lg:h-44 lg:w-44",
    ringTilt: -12,
  },
  helix: {
    orbitLabel: "ORBIT III",
    sectorTag: "Helix Spire",
    gridSpanClass: "col-span-1 md:col-span-6 lg:col-span-4",
    desktopOffset: "lg:translate-y-4",
    sphereSizeClass: "h-28 w-28 sm:h-38 sm:w-38 lg:h-42 lg:w-42",
    ringTilt: 19,
  },
  prism: {
    orbitLabel: "ORBIT III",
    sectorTag: "Prism Anomaly Rift",
    gridSpanClass: "col-span-1 md:col-span-6 lg:col-span-4",
    desktopOffset: "lg:-translate-y-7",
    sphereSizeClass: "h-28 w-28 sm:h-38 sm:w-38 lg:h-46 lg:w-46",
    ringTilt: -18,
  },
  equilibrium: {
    orbitLabel: "ORBIT III",
    sectorTag: "Binary Dual Frontier",
    gridSpanClass: "col-span-1 md:col-span-12 lg:col-span-4",
    desktopOffset: "lg:translate-y-6",
    sphereSizeClass: "h-28 w-28 sm:h-38 sm:w-38 lg:h-42 lg:w-42",
    ringTilt: 15,
  },
};

/**
 * Distinct miniature atmospheric terrain & light environment unique to each
 * confirmed event's visual identity motif clipped organically inside its planetary limb.
 */
function EventWorldAtmosphere({
  motif,
  primaryColor,
  secondaryColor,
  shouldReduceMotion,
}: {
  motif: EventMotifId;
  primaryColor: string;
  secondaryColor: string;
  shouldReduceMotion: boolean;
}) {
  return (
    <svg
      viewBox="0 0 240 240"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-90 transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none"
    >
      {motif === "lattice" && (
        <g stroke={primaryColor} strokeOpacity="0.34" strokeWidth="0.9">
          <path d="M 0 176 L 240 176 M 0 152 L 240 152 M 26 232 L 88 124 M 120 232 L 120 124 M 214 232 L 152 124" />
          <path
            d="M 10 132 Q 120 96 230 132"
            fill="none"
            stroke={secondaryColor}
            strokeDasharray="6 6"
            className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
            strokeOpacity="0.65"
            strokeWidth="1.2"
          />
        </g>
      )}

      {motif === "compass" && (
        <g>
          <polygon points="120,24 220,210 148,210" fill={primaryColor} fillOpacity="0.16" />
          <path
            d="M 0 178 L 54 134 L 116 164 L 176 128 L 240 164 L 240 240 L 0 240 Z"
            fill={primaryColor}
            fillOpacity="0.18"
            stroke={primaryColor}
            strokeOpacity="0.48"
            strokeWidth="1"
          />
        </g>
      )}

      {motif === "hex" && (
        <g stroke={primaryColor} strokeOpacity="0.38" fill="none">
          <polygon
            points="174,40 198,54 198,82 174,96 150,82 150,54"
            strokeWidth="1.2"
            fill={primaryColor}
            fillOpacity="0.08"
          />
          <polygon
            points="66,144 90,158 90,186 66,200 42,186 42,158"
            stroke={secondaryColor}
            strokeWidth="1.1"
            fill={secondaryColor}
            fillOpacity="0.08"
          />
        </g>
      )}

      {motif === "flow" && (
        <g fill="none">
          <path
            d="M 0 144 C 70 144, 96 100, 152 114 C 194 124, 210 166, 240 162"
            stroke={primaryColor}
            strokeOpacity="0.62"
            strokeDasharray="10 6"
            strokeWidth="1.5"
            className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
          />
          <path
            d="M 0 174 C 82 174, 110 132, 168 148 C 204 158, 222 184, 240 184"
            stroke={secondaryColor}
            strokeOpacity="0.48"
            strokeDasharray="6 6"
            strokeWidth="1.2"
            className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
          />
        </g>
      )}

      {motif === "pulse" && (
        <g fill="none">
          <path
            d="M 0 156 L 44 156 L 62 116 L 80 184 L 100 98 L 120 174 L 140 152 L 180 124 L 198 172 L 216 156 L 240 156"
            stroke={primaryColor}
            strokeOpacity="0.64"
            strokeDasharray="8 4"
            strokeWidth="1.5"
            className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
          />
        </g>
      )}

      {motif === "helix" && (
        <g fill="none">
          <path
            d="M 24 202 C 88 156, 156 108, 214 34"
            stroke={primaryColor}
            strokeOpacity="0.54"
            strokeDasharray="8 5"
            strokeWidth="1.4"
            className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
          />
          <path
            d="M 48 214 C 110 168, 178 120, 228 60"
            stroke={secondaryColor}
            strokeOpacity="0.44"
            strokeDasharray="5 5"
            strokeWidth="1.2"
            className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
          />
        </g>
      )}

      {motif === "prism" && (
        <g>
          <polygon points="120,30 226,204 142,204" fill={secondaryColor} fillOpacity="0.16" />
          <polygon points="120,30 88,204 18,204" fill={primaryColor} fillOpacity="0.14" />
          <path
            d="M 0 180 L 96 150 L 154 184 L 240 158 L 240 240 L 0 240 Z"
            fill={primaryColor}
            fillOpacity="0.16"
            stroke={secondaryColor}
            strokeOpacity="0.38"
          />
        </g>
      )}

      {motif === "equilibrium" && (
        <g>
          <circle cx="44" cy="166" r="68" fill={primaryColor} fillOpacity="0.18" />
          <circle cx="196" cy="166" r="68" fill={secondaryColor} fillOpacity="0.18" />
          <line
            x1="0"
            y1="164"
            x2="240"
            y2="164"
            stroke="rgba(255,255,255,0.42)"
            strokeWidth="1.2"
            strokeDasharray="6 6"
            className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
          />
        </g>
      )}
    </svg>
  );
}

interface CelestialDestinationProps {
  event: FestivalEvent;
  index: number;
  aligned: boolean;
  isFocused: boolean;
  onAlign: (event: FestivalEvent) => void;
  onLeaveFocus: () => void;
  shouldReduceMotion: boolean;
}

function CelestialWorldDestination({
  event,
  index,
  aligned,
  isFocused,
  onAlign,
  onLeaveFocus,
  shouldReduceMotion,
}: CelestialDestinationProps) {
  const { prefetchEventSlug, setGravityWell, emitCosmicPulse } = useUniverse();
  const { navigateWithWarp } = usePageTransition();
  const orbRef = useRef<HTMLAnchorElement | null>(null);

  const primary = event.constellationPosition.accentColor;
  const secondary = event.visualIdentity.secondaryColor;
  const profile = WORLD_PROFILES[event.visualIdentity.motif];
  const mobileStagger = index % 2 === 1 ? "max-sm:translate-y-7" : "max-sm:-translate-y-1";

  const activateWell = () => {
    onAlign(event);
    prefetchEventSlug(event.slug);
    const el = orbRef.current;
    if (!el || shouldReduceMotion) return;
    if (window.innerWidth < 1024 || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }
    const rect = el.getBoundingClientRect();
    setGravityWell({
      active: true,
      x: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      y: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      strength: 0.72,
      radius: 220,
      accentColor: primary,
    });
  };

  const handleMouseMove = (e: MouseEvent<HTMLAnchorElement>) => {
    const el = orbRef.current;
    if (!el || shouldReduceMotion) return;
    if (window.innerWidth < 1024 || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = x / Math.max(1, rect.width) - 0.5;
    const ny = y / Math.max(1, rect.height) - 0.5;

    el.style.setProperty("--cgx", `${x.toFixed(1)}px`);
    el.style.setProperty("--cgy", `${y.toFixed(1)}px`);
    el.style.transform = `perspective(900px) rotateX(${(-ny * 5).toFixed(2)}deg) rotateY(${(nx * 5).toFixed(2)}deg) translateY(-4px)`;
  };

  const resetTilt = () => {
    setGravityWell(null);
    onLeaveFocus();
    const el = orbRef.current;
    if (!el) return;
    el.style.transform = "";
  };

  const handleWarpClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    setGravityWell(null);
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth);
    const oy = (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight);

    emitCosmicPulse({
      originX: ox,
      originY: oy,
      accentColor: primary,
      kind: "pulse",
    });

    navigateWithWarp(`/events/${event.slug}`, {
      originX: ox,
      originY: oy,
      accentColor: primary,
      secondaryColor: secondary,
    });
  };

  return (
    <Reveal
      delay={shouldReduceMotion ? 0 : Math.min(index * 0.04, 0.28)}
      className={`flex justify-center ${profile.gridSpanClass} ${mobileStagger} ${profile.desktopOffset}`}
    >
      <Link
        ref={orbRef}
        href={`/events/${event.slug}`}
        onMouseEnter={activateWell}
        onFocus={activateWell}
        onBlur={resetTilt}
        onMouseMove={handleMouseMove}
        onMouseLeave={resetTilt}
        onClick={handleWarpClick}
        aria-label={`${event.name} (${profile.orbitLabel}) — open event details`}
        className="focus-ring-nebula group relative flex w-full max-w-[260px] flex-col items-center rounded-3xl px-2 py-3 text-center transition-transform duration-300 will-change-transform cursor-pointer sm:px-3 sm:py-4"
      >
        {/* Starlight Filament Anchoring Planetary World */}
        <span
          aria-hidden="true"
          className="pointer-events-none hidden sm:block h-6 w-px transition-all duration-500 group-hover:h-8"
          style={{
            background: `linear-gradient(180deg, transparent, ${primary}${isFocused ? "CC" : "66"})`,
          }}
        />

        {/* Orbital Planetary Habitat Sphere */}
        <div className={`relative flex items-center justify-center ${profile.sphereSizeClass}`}>
          {/* Deep Volumetric Atmospheric Corona */}
          <span
            aria-hidden="true"
            className={`${!shouldReduceMotion ? "animate-star-breathe" : ""} pointer-events-none absolute -inset-3 rounded-full blur-2xl transition-opacity duration-500 ${
              isFocused ? "opacity-80" : aligned ? "opacity-48" : "opacity-34 group-hover:opacity-70"
            }`}
            style={{
              background: `radial-gradient(circle, ${primary}88 0%, ${secondary}38 48%, transparent 74%)`,
            }}
          />

          {/* Inclined Planetary Equatorial Ring & Orbiting Moon */}
          <svg
            viewBox="0 0 220 220"
            aria-hidden="true"
            className="pointer-events-none absolute -inset-2.5 h-[calc(100%+1.25rem)] w-[calc(100%+1.25rem)] overflow-visible"
          >
            <g transform={`rotate(${profile.ringTilt} 110 110)`}>
              <ellipse
                cx="110"
                cy="110"
                rx="102"
                ry="26"
                stroke={isFocused || aligned ? primary : `${primary}66`}
                strokeOpacity={isFocused ? "0.9" : "0.62"}
                strokeDasharray="6 6"
                strokeWidth="1.25"
                fill="none"
              />
            </g>
            <g
              className={!shouldReduceMotion ? "animate-orbit-slow" : undefined}
              style={{
                transformOrigin: "110px 110px",
                animationDuration: `${18 + (index % 4) * 5}s`,
              }}
            >
              <circle cx="204" cy="110" r="3" fill={primary} />
              <circle cx="204" cy="110" r="7" fill={primary} fillOpacity="0.24" />
            </g>
          </svg>

          {/* Clipped Illuminated Planetary Body */}
          <div
            className="relative flex h-[92%] w-[92%] items-center justify-center overflow-hidden rounded-full bg-[#060916]/95 transition-all duration-500 group-hover:scale-[1.04]"
            style={{
              boxShadow: isFocused
                ? `inset 0 0 34px ${primary}48, 0 0 42px -8px ${primary}75`
                : `inset 0 0 24px ${primary}30, 0 0 26px -10px ${primary}4A`,
              backgroundImage: `radial-gradient(circle at 34% 28%, ${primary}24 0%, rgba(6,9,20,0.92) 64%, #03050B 100%)`,
            }}
          >
            <EventWorldAtmosphere
              motif={event.visualIdentity.motif}
              primaryColor={primary}
              secondaryColor={secondary}
              shouldReduceMotion={shouldReduceMotion}
            />

            {/* Pointer-Tracked Surface Specular Shimmer */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background: `radial-gradient(150px circle at var(--cgx, 50%) var(--cgy, 42%), ${primary}38, transparent 70%)`,
              }}
            />

            {/* Center Event Motif Core */}
            <div className="relative z-10 h-[66%] w-[78%] transition-transform duration-500 ease-out group-hover:scale-110 motion-reduce:transform-none">
              <EventMotif
                motif={event.visualIdentity.motif}
                primaryColor={primary}
                secondaryColor={secondary}
                className="h-full w-full opacity-95 transition-opacity duration-300 group-hover:opacity-100"
              />
            </div>

            {/* Crisp Luminous Rim Signaling Interactive Surface Without Hover */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border transition-colors duration-300"
              style={{
                borderColor: isFocused ? primary : "rgba(255,255,255,0.22)",
              }}
            />
          </div>

          {/* Floating Orbital Coordinate Index Tag */}
          <span className="pointer-events-none absolute -top-1 right-0 rounded-full border border-white/18 bg-[#060914]/92 px-2 py-0.5 font-mono text-[9px] tabular-nums tracking-[0.14em] text-[#E2E8F0] backdrop-blur-md transition-colors group-hover:border-white/40 group-hover:text-white">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        {/* Borderless Destination Typographic Plinth With Always-Visible Interactive Cue */}
        <div className="mt-3 w-full space-y-1 sm:mt-4 sm:space-y-1.5">
          <p className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#7E8FA6] transition-colors group-hover:text-[#CBD5E1] sm:text-[9.5px] sm:tracking-[0.18em]">
            {profile.orbitLabel}
            <span className="hidden sm:inline"> {"·"} {profile.sectorTag}</span>
          </p>
          <div className="flex items-center justify-center gap-1">
            <h3 className="font-display text-sm font-semibold leading-tight tracking-tight text-[#F5F6FA] transition-colors group-hover:text-white sm:text-lg lg:text-xl">
              {event.name}
            </h3>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0 text-[#94A3B8] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white sm:h-4 sm:w-4"
              aria-hidden="true"
            />
          </div>
          <div
            aria-hidden="true"
            className="mx-auto mt-1 h-[1.5px] w-12 rounded-full opacity-65 transition-all duration-300 group-hover:w-24 group-hover:opacity-100 sm:w-16"
            style={{
              background: `linear-gradient(90deg, transparent, ${primary}, ${secondary}, transparent)`,
            }}
          />
          <p className="pt-0.5 inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#CBD5E1]/90 transition-colors group-hover:text-white sm:text-[10px] sm:tracking-[0.16em]">
            <span>{event.code}</span>
            <span aria-hidden="true" className="text-[#7E8FA6]">·</span>
            <span style={{ color: primary }}>Open</span>
          </p>
        </div>
      </Link>
    </Reveal>
  );
}

/**
 * Events Chapter (`#home-events`) — Spatial Celestial Worlds in the Newborn Star's Light.
 * Renders all eight confirmed destinations cleanly as a single responsive orbital array:
 * - Mobile (`< sm`): compact two-column staggered constellation with connecting SVG orbital curves
 * - Desktop (`lg+`): asymmetrical three-orbit planetary panorama radiating below the AKRITI star
 */
export function EditorialEvents() {
  const shouldReduceMotion = useSafeReducedMotion();
  const { navigateWithWarp } = usePageTransition();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [alignedIds, setAlignedIds] = useState<string[]>([]);
  const [focusedEvent, setFocusedEvent] = useState<FestivalEvent | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "start 25%"],
  });
  const headerY = useTransform(scrollYProgress, [0, 1], [18, 0]);

  const handleAlign = (event: FestivalEvent) => {
    setFocusedEvent(event);
    setAlignedIds((prev) => (prev.includes(event.id) ? prev : [...prev, event.id]));
  };

  const handleSectionWarp = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    navigateWithWarp("/events", {
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#38BDF8",
      secondaryColor: "#7C3AED",
    });
  };

  return (
    <section
      ref={sectionRef}
      id="home-events"
      aria-labelledby="editorial-events-heading"
      className="section-anchor relative z-10 overflow-hidden border-t border-white/[0.06] bg-gradient-to-b from-[#05070E]/64 via-[#060916]/54 to-[#070A14]/60 px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
    >
      {/* Unified Desktop Orbital Arcs & Newborn Starlight Filaments Behind Worlds */}
      <svg
        viewBox="0 0 1200 960"
        preserveAspectRatio="xMidYMin slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden h-full w-full opacity-52 sm:block"
      >
        <defs>
          <radialGradient id="events-star-beacon" cx="50%" cy="0%" r="55%">
            <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.28" />
            <stop offset="45%" stopColor="#A855F7" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#05070E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="600" cy="0" rx="220" ry="70" fill="url(#events-star-beacon)" />

        {/* Three Progressive Asymmetric Orbital Curves */}
        <ellipse
          cx="600"
          cy="-40"
          rx="420"
          ry="280"
          fill="none"
          stroke="rgba(251,191,36,0.22)"
          strokeDasharray="6 12"
          strokeWidth="1.1"
        />
        <ellipse
          cx="600"
          cy="-40"
          rx="680"
          ry="560"
          fill="none"
          stroke="rgba(56,189,248,0.22)"
          strokeDasharray="8 12"
          strokeWidth="1.2"
        />
        <ellipse
          cx="600"
          cy="-40"
          rx="940"
          ry="840"
          fill="none"
          stroke="rgba(168,85,247,0.22)"
          strokeDasharray="5 14"
          strokeWidth="1.1"
        />
      </svg>

      {/* Mobile Connecting Staggered S-Curve Orbital Path */}
      <svg
        viewBox="0 0 390 880"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-52 -z-10 h-[calc(100%-13rem)] w-full opacity-45 sm:hidden"
      >
        <path
          d="M 96 40 C 260 110, 290 210, 294 250 C 296 340, 100 390, 96 470 C 92 560, 292 610, 294 690 C 296 760, 120 820, 96 860"
          fill="none"
          stroke="rgba(56,189,248,0.34)"
          strokeDasharray="5 9"
          strokeWidth="1.2"
          className={!shouldReduceMotion ? "animate-filament-flow" : undefined}
        />
      </svg>

      <div className="mx-auto max-w-7xl">
        <Reveal>
          <motion.div
            style={shouldReduceMotion ? undefined : { y: headerY }}
            className="mb-10 flex flex-col justify-between gap-5 sm:mb-14 lg:flex-row lg:items-end"
          >
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#38BDF8]">
                <span>01 / 05</span>
                <span className="h-px w-6 bg-[#38BDF8]/40" aria-hidden="true" />
                <span>Worlds Orbiting the Newborn Star</span>
                {alignedIds.length >= 3 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/45 bg-[#38BDF8]/10 px-2.5 py-0.5 text-[10px] tracking-[0.16em] text-[#E0F2FE]">
                    <Sparkles className="h-2.5 w-2.5 text-[#38BDF8]" aria-hidden="true" />
                    System Resonating ({alignedIds.length}/8)
                  </span>
                )}
              </div>
              <h2
                id="editorial-events-heading"
                className="font-display text-3xl font-bold tracking-[-0.025em] text-[#F5F6FA] sm:text-4xl lg:text-[2.75rem]"
              >
                Eight Worlds of Discovery
              </h2>
              <p className="text-sm leading-relaxed text-[#A1B0C8] sm:text-base">
                {FESTIVAL_SCHEDULE.publishState === "published"
                  ? `Radiating outward from the newly born star at ${SITE_INFO.institution}, all ${CONFIRMED_EVENTS.length} confirmed destinations form the ${SITE_INFO.name} planetary system. Select any destination to view confirmed schedules, rules, and venues.`
                  : `Radiating outward from the newly born star at ${SITE_INFO.institution}, eight confirmed destinations form the living ${SITE_INFO.name} planetary system. Select any destination to explore its dedicated page; schedules, rules, and venues remain TBA pending release.`}
              </p>
            </div>

            <div className="flex flex-col items-start gap-2.5 lg:items-end">
              <div
                aria-live="polite"
                className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-[#94A3B8]"
              >
                {focusedEvent
                  ? `Target Locked // ${focusedEvent.name} (${WORLD_PROFILES[focusedEvent.visualIdentity.motif].orbitLabel})`
                  : "Select any planetary destination below to enter its route"}
              </div>
              <Link
                href="/events"
                onClick={handleSectionWarp}
                className="focus-ring-nebula inline-flex min-h-11 items-center gap-2.5 rounded-full border border-white/15 bg-[#0A0E1C]/85 px-5 py-2.5 text-sm font-medium text-[#E2E8F0] backdrop-blur-md transition-colors hover:border-[#38BDF8]/50 hover:text-white"
              >
                <span>Open Full Constellation Map</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </Reveal>

        {/* Unified Responsive Orbital Array:
            - Mobile (< md): compact 2-column staggered constellation
            - Desktop (lg+): asymmetrical 3-orbit hierarchy (2 Inner / 3 Mid / 3 Outer) */}
        <div className="grid grid-cols-2 gap-x-2 gap-y-7 pb-10 sm:pb-6 md:grid-cols-12 md:gap-x-6 md:gap-y-12 lg:gap-y-16">
          {CONFIRMED_EVENTS.map((event, idx) => (
            <CelestialWorldDestination
              key={event.id}
              event={event}
              index={idx}
              aligned={alignedIds.includes(event.id)}
              isFocused={focusedEvent?.id === event.id}
              onAlign={handleAlign}
              onLeaveFocus={() => setFocusedEvent(null)}
              shouldReduceMotion={shouldReduceMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
