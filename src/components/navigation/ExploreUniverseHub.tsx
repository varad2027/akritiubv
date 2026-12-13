"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  FlaskConical,
  Orbit,
  Radio,
  Sparkles,
  X,
} from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { COSMIC_EASE } from "@/lib/motion";
import {
  COSMIC_DESTINATIONS,
  OPEN_UNIVERSE_HUB_EVENT,
  SITE_INFO,
  type CosmicDestination,
  type DestinationId,
} from "@/lib/navigation";
import { lockDocumentScroll } from "@/lib/scrollLock";
import { cn } from "@/lib/utils";

interface ExploreUniverseHubProps {
  isOpen: boolean;
  onClose: () => void;
  returnFocusRef?: React.RefObject<HTMLElement | null>;
}

const EMPTY_SUBSCRIBE = () => () => {};
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

type HubInspectId = DestinationId | "star-birth";

interface HubDestinationSpec {
  id: HubInspectId;
  code: string;
  label: string;
  cosmicName: string;
  href: string;
  description: string;
  subSectors: readonly string[];
  accentColor: string;
  secondaryColor: string;
  featured?: boolean;
}

const STAR_BIRTH_HUB_DEST: HubDestinationSpec = {
  id: "star-birth",
  code: "FEATURED · 3D",
  label: "Star Birth",
  cosmicName: "Stellar Nursery Experience",
  href: "/#star-birth",
  description:
    "Interactive 3D GLSL journey through all six astrophysical stages of star formation — from cold molecular cloud to a glowing main-sequence star.",
  subSectors: ["Molecular Cloud", "Accretion & Jets", "Main-Sequence Star"],
  accentColor: "#FDE047",
  secondaryColor: "#38BDF8",
  featured: true,
};

const OUTER_NODES: Record<
  Exclude<HubInspectId, "home">,
  { xPct: number; yPct: number; svgX: number; svgY: number }
> = {
  "star-birth": { xPct: 50, yPct: 16, svgX: 350, svgY: 80 },
  events: { xPct: 19, yPct: 35, svgX: 133, svgY: 175 },
  experiences: { xPct: 81, yPct: 35, svgX: 567, svgY: 175 },
  universe: { xPct: 21, yPct: 77, svgX: 147, svgY: 385 },
  contact: { xPct: 79, yPct: 77, svgX: 553, svgY: 385 },
};

const NODE_ICONS: Record<HubInspectId, typeof Sparkles> = {
  home: Sparkles,
  "star-birth": Sparkles,
  events: Compass,
  experiences: FlaskConical,
  universe: Orbit,
  contact: Radio,
};

function resolveCurrentDestinationId(pathname: string): DestinationId {
  if (pathname === "/events" || pathname.startsWith("/events/")) return "events";
  if (pathname === "/experiences") return "experiences";
  if (pathname === "/universe") return "universe";
  if (pathname === "/contact") return "contact";
  return "home";
}

/**
 * Fullscreen Interactive Cosmic Exploration Hub:
 * - Desktop/Tablet: Central AKRITI Star (`HOME`) orbited by 4 interconnected destination
 *   clusters (`EVENTS`, `EXPERIENCES`, `UNIVERSE`, `CONTACT`), filament illumination,
 *   keyboard focus telemetry inspector, and selection-triggered energy propagation.
 * - Mobile (`< 768px`): Ergonomic vertical cosmic origin spine with generous `44px+`
 *   touch cards requiring zero pinching or precision tapping.
 * - Accessibility: Focus trapping, Escape dismissal, background scroll lock, and
 *   strict focus restoration back to the triggering control.
 */
export function ExploreUniverseHub({
  isOpen,
  onClose,
  returnFocusRef,
}: ExploreUniverseHubProps) {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const { navigateWithWarp } = usePageTransition();
  const {
    exploredEventIds,
    totalEventsCount,
    discoveredSecrets,
    emitCosmicPulse,
    recordSecretDiscovery,
  } = useUniverse();

  const currentDestId = useMemo(
    () => resolveCurrentDestinationId(pathname),
    [pathname],
  );

  const [hoveredId, setHoveredId] = useState<HubInspectId | null>(null);
  const [propagatingId, setPropagatingId] = useState<HubInspectId | null>(null);
  const [overdriveActive, setOverdriveActive] = useState(false);
  const isClient = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false,
  );

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const mapFieldRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const prevFocusedRef = useRef<HTMLElement | null>(null);
  const navTimeoutRef = useRef<number | null>(null);
  const hubRafRef = useRef<number | null>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrRef = useRef({ x: 0, y: 0 });

  const allHubDestinations: readonly HubDestinationSpec[] = [
    COSMIC_DESTINATIONS[0],
    STAR_BIRTH_HUB_DEST,
    ...COSMIC_DESTINATIONS.slice(1),
  ];

  const activeInspectId: HubInspectId = hoveredId ?? currentDestId;
  const inspectedDest =
    allHubDestinations.find((d) => d.id === activeInspectId) ??
    allHubDestinations[0];

  const handleClose = () => {
    setHoveredId(null);
    setPropagatingId(null);
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;

    const returnTriggerEl = returnFocusRef?.current ?? null;
    prevFocusedRef.current = document.activeElement as HTMLElement | null;
    const unlockScroll = lockDocumentScroll();
    const openFocusFrame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setHoveredId(null);
        setPropagatingId(null);
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(openFocusFrame);
      window.removeEventListener("keydown", handleKeyDown);
      unlockScroll();
      if (navTimeoutRef.current !== null) {
        window.clearTimeout(navTimeoutRef.current);
        navTimeoutRef.current = null;
      }
      if (hubRafRef.current !== null) {
        window.cancelAnimationFrame(hubRafRef.current);
        hubRafRef.current = null;
      }
      window.requestAnimationFrame(() => {
        const restoreTarget = returnTriggerEl ?? prevFocusedRef.current;
        restoreTarget?.focus();
      });
    };
  }, [isOpen, onClose, returnFocusRef]);

  const handleMapPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType === "touch") return;
    const field = mapFieldRef.current;
    if (!field) return;
    const rect = field.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    pointerTargetRef.current = { x: nx * 18, y: ny * 14 };

    if (hubRafRef.current === null) {
      const animateMap = () => {
        const el = mapFieldRef.current;
        if (!el) {
          hubRafRef.current = null;
          return;
        }
        const curr = pointerCurrRef.current;
        const tgt = pointerTargetRef.current;
        curr.x += (tgt.x - curr.x) * 0.14;
        curr.y += (tgt.y - curr.y) * 0.14;
        el.style.setProperty("--hub-x", `${curr.x.toFixed(2)}px`);
        el.style.setProperty("--hub-y", `${curr.y.toFixed(2)}px`);

        if (Math.abs(tgt.x - curr.x) > 0.08 || Math.abs(tgt.y - curr.y) > 0.08) {
          hubRafRef.current = window.requestAnimationFrame(animateMap);
        } else {
          hubRafRef.current = null;
        }
      };
      hubRafRef.current = window.requestAnimationFrame(animateMap);
    }
  };

  const handleTriggerCoreOverdrive = (
    e: React.MouseEvent<HTMLButtonElement>,
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setOverdriveActive(true);
    emitCosmicPulse({
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#F97316",
      kind: "supernova-pulse",
    });
    recordSecretDiscovery(
      "hub-core-overdrive",
      "Harmonic Core Overdrive",
      "All five cosmic navigation filaments synchronized inside Explore Universe.",
      "#F97316",
    );
  };

  const handleSelectDestination = (
    dest: HubDestinationSpec | CosmicDestination,
    event?: React.MouseEvent<HTMLButtonElement>,
  ) => {
    const rect = event?.currentTarget.getBoundingClientRect();
    const ox = rect
      ? (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth)
      : 0.5;
    const oy = rect
      ? (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight)
      : 0.45;

    emitCosmicPulse({
      originX: ox,
      originY: oy,
      accentColor: dest.accentColor,
      kind: dest.id === "home" ? "burst" : "constellation-shift",
    });

    if (shouldReduceMotion || dest.href === pathname) {
      handleClose();
      navigateWithWarp(dest.href, {
        originX: ox,
        originY: oy,
        accentColor: dest.accentColor,
        secondaryColor: dest.secondaryColor,
      });
      return;
    }

    setPropagatingId(dest.id);
    if (navTimeoutRef.current !== null) {
      window.clearTimeout(navTimeoutRef.current);
    }
    navTimeoutRef.current = window.setTimeout(() => {
      navTimeoutRef.current = null;
      handleClose();
      navigateWithWarp(dest.href, {
        originX: ox,
        originY: oy,
        accentColor: dest.accentColor,
        secondaryColor: dest.secondaryColor,
      });
    }, 150);
  };

  if (!isClient) return null;

  const homeDest = COSMIC_DESTINATIONS[0];
  const outerDests: readonly (HubDestinationSpec & { id: Exclude<HubInspectId, "home"> })[] = [
    STAR_BIRTH_HUB_DEST as HubDestinationSpec & { id: "star-birth" },
    ...COSMIC_DESTINATIONS.filter(
      (d): d is CosmicDestination & { id: Exclude<DestinationId, "home"> } =>
        d.id !== "home",
    ),
  ];

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dialogRef}
          id="explore-universe-hub"
          role="dialog"
          aria-modal="true"
          aria-label="Explore the AKRITI Universe"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0.12 : 0.24, ease: COSMIC_EASE }}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-[#04060D]/95 backdrop-blur-2xl"
          data-modal-scroll="true"
        >
          {/* Ambient Deep-Space Backdrop & Subtle Radial Field */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 -z-10"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 65% 55% at 36% 48%, rgba(124, 58, 237, 0.2), transparent 72%), radial-gradient(ellipse 48% 42% at 74% 32%, rgba(56, 189, 248, 0.14), transparent 70%), radial-gradient(circle at 50% 50%, rgba(249, 115, 22, 0.08), transparent 62%)",
            }}
          />

          {/* Top Bar */}
          <header className="mx-auto flex w-full max-w-7xl shrink-0 items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-nebula)]/60 bg-[var(--accent-purple)]/15 text-[var(--accent-blue)]">
                <Orbit className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--accent-blue)]">
                  {SITE_INFO.name} {"//"} Cosmic Exploration Hub
                </p>
                <p className="font-display text-sm font-semibold text-[var(--text-primary)] sm:text-base">
                  Navigate Destinations Through the {SITE_INFO.theme} Star Map
                </p>
              </div>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={handleClose}
              aria-label="Close Explore Universe hub"
              className="focus-ring-nebula inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[#0A0F1F]/90 px-3.5 py-2 font-mono text-xs uppercase tracking-[0.16em] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-blue)]/60 hover:text-white"
            >
              <span className="hidden sm:inline">Close</span>
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </header>

          {/* Main Hub Canvas */}
          <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 lg:px-8">
            {/* DESKTOP & TABLET INTERACTIVE COSMIC ORBITAL MAP */}
            <div className="hidden items-center gap-6 md:grid md:grid-cols-1 lg:grid-cols-12 lg:gap-8">
              {/* Interactive Star Map Field */}
              <div
                ref={mapFieldRef}
                onPointerMove={handleMapPointerMove}
                className="relative h-[430px] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#050814]/85 lg:col-span-8 lg:h-[520px]"
              >
                <div
                  aria-hidden="true"
                  className="nebula-grid-overlay pointer-events-none absolute -inset-6 opacity-50 transition-transform duration-300 will-change-transform"
                  style={{
                    transform:
                      "translate3d(calc(var(--hub-x, 0px) * -0.45), calc(var(--hub-y, 0px) * -0.45), 0)",
                  }}
                />

                {/* Rotating Subtle Orbital Astrolabe Aura */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[var(--accent-blue)]/20 animate-orbital-spin motion-reduce:hidden"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--accent-violet)]/25 animate-orbital-spin-reverse motion-reduce:hidden"
                />

                {/* Orbital Pathways & Connected Destination Filaments SVG */}
                <svg
                  viewBox="0 0 700 500"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
                  style={{
                    transform:
                      "translate3d(calc(var(--hub-x, 0px) * 0.28), calc(var(--hub-y, 0px) * 0.28), 0)",
                  }}
                  preserveAspectRatio="none"
                >
                  <defs>
                    <radialGradient id="hub-core-aura" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="rgba(255,247,237,0.9)" />
                      <stop offset="28%" stopColor="rgba(249,115,22,0.5)" />
                      <stop offset="65%" stopColor="rgba(168,85,247,0.18)" />
                      <stop offset="100%" stopColor="rgba(5,7,14,0)" />
                    </radialGradient>
                  </defs>

                  <circle
                    cx="350"
                    cy="250"
                    r={overdriveActive ? 155 : 115}
                    fill="url(#hub-core-aura)"
                    opacity={overdriveActive ? 0.95 : 0.72}
                  />
                  <ellipse
                    cx="350"
                    cy="250"
                    rx="250"
                    ry="172"
                    fill="none"
                    stroke={overdriveActive ? "rgba(232,121,249,0.42)" : "rgba(148,163,184,0.16)"}
                    strokeWidth="1"
                    strokeDasharray="4 6"
                  />
                  <circle
                    cx="350"
                    cy="250"
                    r="116"
                    fill="none"
                    stroke={overdriveActive ? "rgba(249,115,22,0.55)" : "rgba(168,85,247,0.25)"}
                    strokeWidth={overdriveActive ? "1.6" : "1"}
                  />

                  {/* Outer progression arc loop */}
                  <path
                    d="M350 80 L567 175 L553 385 L147 385 L133 175 Z"
                    fill="none"
                    stroke={overdriveActive ? "rgba(56,189,248,0.34)" : "rgba(148,163,184,0.14)"}
                    strokeWidth="1"
                  />

                  {/* Radial filaments from Central HOME Star to each Destination */}
                  {outerDests.map((dest) => {
                    const pos = OUTER_NODES[dest.id];
                    const highlighted =
                      overdriveActive ||
                      activeInspectId === dest.id ||
                      propagatingId === dest.id;
                    return (
                      <g key={dest.id}>
                        <line
                          x1="350"
                          y1="250"
                          x2={pos.svgX}
                          y2={pos.svgY}
                          stroke={highlighted ? dest.accentColor : "rgba(148,163,184,0.28)"}
                          strokeWidth={highlighted ? 2.2 : 1.15}
                          strokeDasharray={highlighted ? "none" : "5 5"}
                          strokeOpacity={highlighted ? 0.95 : 0.65}
                        />
                        {propagatingId === dest.id && !shouldReduceMotion && (
                          <motion.circle
                            r="5.5"
                            fill="#ffffff"
                            initial={{ cx: 350, cy: 250, opacity: 1 }}
                            animate={{ cx: pos.svgX, cy: pos.svgY, opacity: 0.9 }}
                            transition={{ duration: 0.14, ease: "easeOut" }}
                          />
                        )}
                      </g>
                    );
                  })}
                </svg>

                {/* Secret Harmonic Core Resonance Trigger inside Hub */}
                <button
                  type="button"
                  onClick={handleTriggerCoreOverdrive}
                  aria-pressed={overdriveActive}
                  aria-label="Pulse Core Resonance — Harmonic Overdrive"
                  className="focus-ring-nebula absolute bottom-3 left-3 z-10 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 bg-[#070B18]/88 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent-orange)] backdrop-blur-md transition-colors hover:border-[var(--accent-orange)]/75 hover:text-white"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{overdriveActive ? "Core Overdrive Active" : "Pulse Core Resonance"}</span>
                </button>

                {/* Central Origin Star Node — HOME */}
                <button
                  type="button"
                  onMouseEnter={() => setHoveredId("home")}
                  onFocus={() => setHoveredId("home")}
                  onClick={(e) => handleSelectDestination(homeDest, e)}
                  aria-label="Home — Central Origin Star"
                  aria-current={currentDestId === "home" ? "page" : undefined}
                  style={{ left: "50%", top: "50%" }}
                  className={cn(
                    "focus-ring-nebula group absolute flex min-h-14 min-w-14 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full px-4 py-3 text-center transition-transform duration-300 hover:scale-105",
                    currentDestId === "home" &&
                      "ring-2 ring-[var(--accent-orange)]/75 ring-offset-2 ring-offset-[#050814]",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-14 w-14 items-center justify-center rounded-full border border-orange-200/70 bg-gradient-to-br from-orange-100 via-orange-400 to-purple-600 shadow-[0_0_32px_rgba(249,115,22,0.75)]",
                      !shouldReduceMotion && "motion-safe:animate-pulse",
                    )}
                  >
                    <Sparkles className="h-5 w-5 text-[#05070E]" aria-hidden="true" />
                  </span>
                  <span className="mt-2 whitespace-nowrap rounded-full border border-white/15 bg-[#050814]/90 px-3 py-0.5 font-display text-xs font-bold tracking-[0.14em] text-white">
                    HOME
                  </span>
                  <span className="mt-0.5 whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.16em] text-orange-200">
                    Central Star
                  </span>
                </button>

                {/* Four Interconnected Orbital Destination Nodes */}
                {outerDests.map((dest) => {
                  const pos = OUTER_NODES[dest.id];
                  const Icon = NODE_ICONS[dest.id];
                  const isCurrent = currentDestId === dest.id;
                  const isHighlighted =
                    activeInspectId === dest.id || propagatingId === dest.id;

                  return (
                    <button
                      key={dest.id}
                      type="button"
                      onMouseEnter={() => setHoveredId(dest.id)}
                      onFocus={() => setHoveredId(dest.id)}
                      onClick={(e) => handleSelectDestination(dest, e)}
                      aria-label={`${dest.label} — ${dest.cosmicName}`}
                      aria-current={isCurrent ? "page" : undefined}
                      style={{
                        left: `${pos.xPct}%`,
                        top: `${pos.yPct}%`,
                        borderColor: isHighlighted
                          ? dest.accentColor
                          : dest.featured
                            ? "rgba(253,224,71,0.42)"
                            : "rgba(148,163,184,0.28)",
                        boxShadow: isHighlighted
                          ? `0 0 28px -4px ${dest.accentColor}66`
                          : "none",
                      }}
                      className={cn(
                        "focus-ring-nebula group absolute flex min-h-14 min-w-[152px] -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-2xl border bg-[#070B18]/92 px-4 py-3 text-left backdrop-blur-md transition-all duration-200 hover:scale-[1.03]",
                        isCurrent && "bg-[#0D142B]/96",
                      )}
                    >
                      <span
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#04060D]"
                        style={{ color: dest.accentColor }}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5 font-display text-sm font-bold tracking-wide text-white">
                          <span>{dest.label.toUpperCase()}</span>
                          {dest.featured && (
                            <span className="rounded-full border border-[#FDE047]/45 bg-[#FDE047]/15 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-wider text-[#FDE047]">
                              Featured
                            </span>
                          )}
                          {isCurrent && (
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: dest.accentColor }}
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <span className="block truncate font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-secondary)]">
                          {dest.cosmicName}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Telemetry Inspector Side Panel */}
              <div className="nebula-surface flex h-full flex-col justify-between rounded-2xl p-6 lg:col-span-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em]"
                      style={{ color: inspectedDest.accentColor }}
                    >
                      {inspectedDest.code} {"//"} TELEMETRY
                    </span>
                    {currentDestId === inspectedDest.id && (
                      <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-white">
                        Current Location
                      </span>
                    )}
                  </div>

                  <h2 className="mt-4 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                    {inspectedDest.label}
                  </h2>
                  <p
                    className="mt-1 font-mono text-xs uppercase tracking-[0.16em]"
                    style={{ color: inspectedDest.accentColor }}
                  >
                    {inspectedDest.cosmicName}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {inspectedDest.description}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {inspectedDest.subSectors.map((sector) => (
                      <span
                        key={sector}
                        className="rounded-md border border-[var(--border-subtle)] bg-[#05070E]/75 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]"
                      >
                        {sector}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 space-y-4 border-t border-[var(--border-subtle)] pt-5">
                  <div className="flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
                    <span>Portals Explored</span>
                    <span className="text-[var(--accent-blue)]">
                      {exploredEventIds.length}/{totalEventsCount} · {discoveredSecrets.length} Signals
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleSelectDestination(inspectedDest, e)}
                    className="focus-ring-nebula inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold tracking-wide text-white transition-all hover:brightness-110"
                    style={{
                      background: `linear-gradient(90deg, ${inspectedDest.secondaryColor}, ${inspectedDest.accentColor})`,
                    }}
                  >
                    <span>
                      {currentDestId === inspectedDest.id
                        ? `Stay on ${inspectedDest.label}`
                        : `Warp to ${inspectedDest.label}`}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* MOBILE TOUCH-OPTIMISED COSMIC ORIGIN SPINE (< 768px) */}
            <div className="space-y-4 md:hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[#070B18]/85 px-4 py-3 font-mono text-[11px] text-[var(--text-secondary)]">
                <span>Tap any destination cluster below to warp cleanly.</span>
                <button
                  type="button"
                  onClick={handleTriggerCoreOverdrive}
                  aria-pressed={overdriveActive}
                  className="focus-ring-nebula inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[var(--accent-orange)]/45 bg-[var(--accent-orange)]/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent-orange)]"
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>{overdriveActive ? "Overdrive Active" : "Pulse Core"}</span>
                </button>
              </div>

              <div className="relative pl-5">
                {/* Vertical Cosmic Filament Spine */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-6 left-2 top-6 w-px bg-gradient-to-b from-[var(--accent-orange)] via-[var(--accent-blue)] to-[var(--accent-violet)] opacity-60"
                />

                <div className="space-y-3">
                  {allHubDestinations.map((dest) => {
                    const Icon = NODE_ICONS[dest.id];
                    const isCurrent = currentDestId === dest.id;
                    return (
                      <div key={dest.id} className="relative">
                        <span
                          aria-hidden="true"
                          className="absolute -left-[17px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full border border-white/40"
                          style={{ backgroundColor: dest.accentColor }}
                        />
                        <button
                          type="button"
                          onClick={(e) => handleSelectDestination(dest, e)}
                          aria-current={isCurrent ? "page" : undefined}
                          className={cn(
                            "focus-ring-nebula flex min-h-[72px] w-full items-center justify-between gap-3 rounded-2xl border bg-[#070B18]/92 px-4 py-3.5 text-left transition-colors active:scale-[0.99]",
                            isCurrent
                              ? "border-[var(--border-nebula)] bg-[#0C1226]"
                              : dest.featured
                                ? "border-[#FDE047]/40 hover:border-[#FDE047]/70"
                                : "border-[var(--border-subtle)] hover:border-white/25",
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#04060D]"
                              style={{ color: dest.accentColor }}
                            >
                              <Icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-display text-base font-bold text-white">
                                  {dest.label}
                                </span>
                                {dest.featured && (
                                  <span className="rounded-full border border-[#FDE047]/40 bg-[#FDE047]/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#FDE047]">
                                    Featured 3D
                                  </span>
                                )}
                                {isCurrent && (
                                  <span className="rounded-full border border-white/15 bg-white/[0.08] px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-white">
                                    Active
                                  </span>
                                )}
                              </div>
                              <p
                                className="font-mono text-[10px] uppercase tracking-[0.14em]"
                                style={{ color: dest.accentColor }}
                              >
                                {dest.cosmicName}
                              </p>
                              <p className="mt-1 line-clamp-2 text-xs leading-snug text-[var(--text-secondary)]">
                                {dest.description}
                              </p>
                            </div>
                          </div>
                          <ArrowRight
                            className="h-4 w-4 shrink-0 text-[var(--text-secondary)]"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export { OPEN_UNIVERSE_HUB_EVENT };
