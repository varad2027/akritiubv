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
import { COSMIC_EASE } from "@/lib/motion";
import { SITE_INFO } from "@/lib/navigation";
import type { EventMotifId, FestivalEvent } from "@/types/event";

interface WorldMetadata {
  sectorTag: string;
  colSpan: string;
  backdropClass: string;
}

const WORLD_THEMES: Record<EventMotifId, WorldMetadata> = {
  lattice: {
    sectorTag: "Matrix Sector · Grid World",
    colSpan: "lg:col-span-5",
    backdropClass: "from-[#091529]/95 via-[#091122]/90 to-[#060913]/95",
  },
  compass: {
    sectorTag: "Solar Ridge · Searchlight Horizon",
    colSpan: "lg:col-span-4",
    backdropClass: "from-[#1B110B]/92 via-[#0E0B16]/90 to-[#060913]/95",
  },
  hex: {
    sectorTag: "Molecular Vault · Benzene Mist",
    colSpan: "lg:col-span-3",
    backdropClass: "from-[#140C28]/95 via-[#0B0E1D]/90 to-[#060913]/95",
  },
  flow: {
    sectorTag: "Conduit Valley · Plasma Stream",
    colSpan: "lg:col-span-3",
    backdropClass: "from-[#081A24]/95 via-[#091020]/90 to-[#060913]/95",
  },
  pulse: {
    sectorTag: "Harmonic Field · Frequency Wave",
    colSpan: "lg:col-span-6",
    backdropClass: "from-[#1A0D29]/95 via-[#0A0F20]/92 to-[#060913]/95",
  },
  helix: {
    sectorTag: "Helix Spire · Twin Ascent",
    colSpan: "lg:col-span-3",
    backdropClass: "from-[#0B1730]/95 via-[#090F20]/90 to-[#060913]/95",
  },
  prism: {
    sectorTag: "Prism Cavern · Anomaly Rift",
    colSpan: "lg:col-span-6",
    backdropClass: "from-[#160D28]/95 via-[#120E1E]/92 to-[#060913]/95",
  },
  equilibrium: {
    sectorTag: "Binary Frontier · Dual Polarity",
    colSpan: "lg:col-span-6",
    backdropClass: "from-[#19100B]/92 via-[#090E1C]/90 to-[#081626]/95",
  },
};

/**
 * Distinct miniature atmospheric terrain & light environment unique to each
 * confirmed event's visual identity motif (never repetitive empty glass tiles).
 */
function EventWorldBackdrop({
  motif,
  primaryColor,
  secondaryColor,
}: {
  motif: EventMotifId;
  primaryColor: string;
  secondaryColor: string;
}) {
  return (
    <svg
      viewBox="0 0 360 220"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-55 transition-opacity duration-500 group-hover:opacity-85"
    >
      {motif === "lattice" && (
        <g stroke={primaryColor} strokeOpacity="0.16" strokeWidth="0.8">
          <path d="M 0 185 L 360 185 M 0 160 L 360 160 M 30 220 L 90 130 M 110 220 L 145 130 M 190 220 L 200 130 M 270 220 L 255 130 M 340 220 L 305 130" />
          <path
            d="M 0 142 Q 180 120 360 142"
            fill="none"
            stroke={secondaryColor}
            strokeOpacity="0.28"
          />
        </g>
      )}

      {motif === "compass" && (
        <g>
          <polygon
            points="180,25 320,210 250,210"
            fill={primaryColor}
            fillOpacity="0.06"
          />
          <path
            d="M 0 182 Q 95 148 195 174 T 360 164 L 360 220 L 0 220 Z"
            fill={primaryColor}
            fillOpacity="0.1"
            stroke={primaryColor}
            strokeOpacity="0.28"
            strokeWidth="0.9"
          />
        </g>
      )}

      {motif === "hex" && (
        <g stroke={primaryColor} strokeOpacity="0.18" fill="none">
          <polygon points="295,18 326,36 326,72 295,90 264,72 264,36" strokeWidth="0.9" />
          <polygon points="56,128 84,144 84,176 56,192 28,176 28,144" stroke={secondaryColor} strokeWidth="0.8" />
        </g>
      )}

      {motif === "flow" && (
        <g fill="none">
          <path
            d="M 0 168 C 90 168, 120 124, 210 132 C 285 138, 305 178, 360 174"
            stroke={primaryColor}
            strokeOpacity="0.34"
            strokeWidth="1.2"
          />
          <path
            d="M 0 188 C 110 188, 145 144, 235 154 C 300 162, 325 192, 360 192"
            stroke={secondaryColor}
            strokeOpacity="0.26"
            strokeDasharray="6 4"
            strokeWidth="1"
          />
        </g>
      )}

      {motif === "pulse" && (
        <g fill="none">
          <path
            d="M 0 164 L 68 164 L 88 134 L 108 186 L 130 120 L 154 176 L 172 164 L 360 164"
            stroke={primaryColor}
            strokeOpacity="0.3"
            strokeWidth="1.2"
          />
          <line x1="0" y1="184" x2="360" y2="184" stroke={secondaryColor} strokeOpacity="0.18" />
        </g>
      )}

      {motif === "helix" && (
        <g fill="none">
          <path
            d="M 30 210 C 120 170, 240 120, 330 30"
            stroke={primaryColor}
            strokeOpacity="0.24"
            strokeWidth="1.1"
          />
          <path
            d="M 70 215 C 160 175, 270 130, 355 55"
            stroke={secondaryColor}
            strokeOpacity="0.2"
            strokeDasharray="5 5"
            strokeWidth="1"
          />
        </g>
      )}

      {motif === "prism" && (
        <g>
          <polygon
            points="178,34 350,210 210,210"
            fill={secondaryColor}
            fillOpacity="0.08"
          />
          <polygon
            points="178,34 115,210 10,210"
            fill={primaryColor}
            fillOpacity="0.06"
          />
          <path
            d="M 0 186 L 145 162 L 235 190 L 360 172 L 360 220 L 0 220 Z"
            fill={primaryColor}
            fillOpacity="0.08"
          />
        </g>
      )}

      {motif === "equilibrium" && (
        <g>
          <circle cx="38" cy="180" r="88" fill={primaryColor} fillOpacity="0.08" />
          <circle cx="322" cy="180" r="88" fill={secondaryColor} fillOpacity="0.08" />
          <line
            x1="0"
            y1="176"
            x2="360"
            y2="176"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="0.9"
            strokeDasharray="4 6"
          />
        </g>
      )}
    </svg>
  );
}

interface HomeEventCardProps {
  event: FestivalEvent;
  index: number;
  aligned: boolean;
  onAlign: (id: string) => void;
  shouldReduceMotion: boolean;
}

function InteractiveHomeEventCard({
  event,
  index,
  aligned,
  onAlign,
  shouldReduceMotion,
}: HomeEventCardProps) {
  const { prefetchEventSlug, setGravityWell, emitCosmicPulse } = useUniverse();
  const { navigateWithWarp } = usePageTransition();
  const cardRef = useRef<HTMLAnchorElement | null>(null);

  const primary = event.constellationPosition.accentColor;
  const secondary = event.visualIdentity.secondaryColor;
  const worldMeta = WORLD_THEMES[event.visualIdentity.motif];

  const activateWell = () => {
    onAlign(event.id);
    prefetchEventSlug(event.slug);
    const el = cardRef.current;
    if (!el || shouldReduceMotion) return;
    if (window.innerWidth < 1024 || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }
    const rect = el.getBoundingClientRect();
    setGravityWell({
      active: true,
      x: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      y: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      strength: 0.68,
      radius: 210,
      accentColor: primary,
    });
  };

  const handleMouseMove = (e: MouseEvent<HTMLAnchorElement>) => {
    const el = cardRef.current;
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
    el.style.transform = `perspective(900px) rotateX(${(-ny * 4.2).toFixed(2)}deg) rotateY(${(nx * 4.2).toFixed(2)}deg) translateY(-3px)`;
  };

  const resetCardTilt = () => {
    setGravityWell(null);
    const el = cardRef.current;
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
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: 0.5,
        delay: shouldReduceMotion ? 0 : Math.min(index * 0.05, 0.35),
        ease: COSMIC_EASE,
      }}
      className={`h-full ${worldMeta.colSpan}`}
    >
      <Link
        ref={cardRef}
        href={`/events/${event.slug}`}
        onMouseEnter={activateWell}
        onFocus={activateWell}
        onBlur={resetCardTilt}
        onMouseMove={handleMouseMove}
        onMouseLeave={resetCardTilt}
        onClick={handleWarpClick}
        className={`focus-ring-nebula group relative flex min-h-[230px] h-full flex-col justify-between overflow-hidden rounded-2xl border bg-gradient-to-br p-5 transition-[border-color,box-shadow] duration-300 will-change-transform sm:min-h-[250px] sm:p-6 ${worldMeta.backdropClass} ${
          aligned ? "border-white/25" : "border-white/[0.09] hover:border-white/30"
        }`}
        style={
          aligned
            ? { boxShadow: `0 14px 38px -18px ${primary}` }
            : undefined
        }
      >
        {/* Top Chromatic Edge Accent */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] opacity-55 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `linear-gradient(90deg, ${primary}, ${secondary}, transparent)`,
          }}
        />

        {/* Distinct World Terrain & Light Field */}
        <EventWorldBackdrop
          motif={event.visualIdentity.motif}
          primaryColor={primary}
          secondaryColor={secondary}
        />

        {/* Pointer-Tracked Radial Surface Illumination (Desktop) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: `radial-gradient(240px circle at var(--cgx, 50%) var(--cgy, 42%), ${primary}28, transparent 70%)`,
          }}
        />

        {/* World Atmospheric Glow Orb */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full opacity-22 blur-2xl transition-opacity duration-500 group-hover:opacity-48"
          style={{
            background: `radial-gradient(circle, ${primary} 0%, transparent 72%)`,
          }}
        />

        {/* World Header: Index & Sector Environment Tag */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="font-mono text-xs tabular-nums tracking-[0.14em] text-[#94A3B8]">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="hidden sm:inline font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#7E8FA6] transition-colors group-hover:text-[#CBD5E1]">
              {worldMeta.sectorTag}
            </span>
          </div>
          <span
            className={`h-1.5 rounded-full transition-all duration-300 ${
              aligned
                ? "w-8 opacity-100"
                : "w-5 opacity-60 group-hover:w-8 group-hover:opacity-100"
            }`}
            style={{ backgroundColor: primary }}
            aria-hidden="true"
          />
        </div>

        {/* Center Motif Showcase */}
        <div className="relative z-10 my-4 flex items-center justify-center py-2">
          <div className="h-24 w-36 transition-transform duration-500 ease-out group-hover:scale-110 motion-reduce:transform-none">
            <EventMotif
              motif={event.visualIdentity.motif}
              primaryColor={primary}
              secondaryColor={secondary}
              className="h-full w-full opacity-88 transition-opacity duration-300 group-hover:opacity-100"
            />
          </div>
        </div>

        {/* Footer Title + Dynamic Portal Affix */}
        <div className="relative z-10 border-t border-white/[0.08] pt-3.5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-lg font-semibold leading-snug text-[#F5F6FA] transition-colors group-hover:text-white sm:text-xl">
              {event.name}
            </h3>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-[#7E8FA6] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#7E8FA6] transition-colors group-hover:text-[#CBD5E1]">
            <span>{event.code} · Frontier</span>
            <span className="opacity-75 transition-opacity group-hover:opacity-100">
              Enter World
            </span>
          </p>
        </div>
      </Link>
    </motion.div>
  );
}

/**
 * Events Chapter (`#home-events`) — The Eight Worlds of Mission Genesis.
 * Asymmetric spatial layout giving every competition its own terrain, atmosphere,
 * interactive 3D tilt, gravity well, and Portal Activation transition into `/events/[slug]`.
 */
export function EditorialEvents() {
  const shouldReduceMotion = useSafeReducedMotion();
  const { navigateWithWarp } = usePageTransition();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [alignedIds, setAlignedIds] = useState<string[]>([]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "start 25%"],
  });
  const headerY = useTransform(scrollYProgress, [0, 1], [18, 0]);

  const handleAlign = (id: string) => {
    setAlignedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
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
      className="section-anchor relative z-10 border-t border-white/[0.08] bg-gradient-to-b from-[#05070E]/82 via-[#060914]/76 to-[#070A14]/72 px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28"
    >
      <div className="mx-auto max-w-7xl">
        <Reveal>
          <motion.div
            style={shouldReduceMotion ? undefined : { y: headerY }}
            className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
          >
            <div className="max-w-2xl space-y-3">
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-[#38BDF8]">
                <span>01 / 05</span>
                <span className="h-px w-6 bg-[#38BDF8]/40" aria-hidden="true" />
                <span>Event Worlds</span>
                {alignedIds.length >= 3 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38BDF8]/45 bg-[#38BDF8]/10 px-2.5 py-0.5 text-[10px] tracking-[0.16em] text-[#E0F2FE]">
                    <Sparkles className="h-2.5 w-2.5 text-[#38BDF8]" aria-hidden="true" />
                    Constellation Resonating ({alignedIds.length}/8)
                  </span>
                )}
              </div>
              <h2
                id="editorial-events-heading"
                className="font-display text-3xl font-bold tracking-[-0.025em] text-[#F5F6FA] sm:text-4xl lg:text-[2.75rem]"
              >
                Eight Confirmed Event Worlds
              </h2>
              <p className="text-sm leading-relaxed text-[#A1B0C8] sm:text-base">
                Charted destinations across {SITE_INFO.name} at {SITE_INFO.institution}. Select any world to open its dedicated detail route; full rules, timings, and venues remain TBA pending release.
              </p>
            </div>

            <Link
              href="/events"
              onClick={handleSectionWarp}
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2.5 self-start rounded-full border border-white/15 bg-[#0A0E1C]/85 px-5 py-2.5 text-sm font-medium text-[#E2E8F0] backdrop-blur-md transition-colors hover:border-[#38BDF8]/50 hover:text-white lg:self-auto"
            >
              <span>Constellation & Schedule</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </motion.div>
        </Reveal>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 sm:gap-5">
          {CONFIRMED_EVENTS.map((event, index) => (
            <InteractiveHomeEventCard
              key={event.id}
              event={event}
              index={index}
              aligned={alignedIds.includes(event.id)}
              onAlign={handleAlign}
              shouldReduceMotion={shouldReduceMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
