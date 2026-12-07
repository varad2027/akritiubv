"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  Flame,
  Handshake,
  Link2,
  Orbit,
  Radio,
  RotateCw,
  Sparkles,
  Users,
  FlaskConical,
} from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { EventMotif } from "@/components/events/EventMotif";
import { GenesisSingularity } from "@/components/home-universe/GenesisSingularity";
import { MobileCosmosDeck } from "@/components/home-universe/MobileCosmosDeck";
import {
  OrreryFieldSVG,
  type FilamentBridge,
} from "@/components/home-universe/OrreryFieldSVG";
import {
  ANOMALY_POS,
  SINGULARITY_POS,
  SPATIAL_EVENTS,
  SPATIAL_SECTORS,
  type InspectedSpatialTarget,
  type SectorNodeId,
  type SpatialEventNode,
  type SpatialSectorNode,
} from "@/components/home-universe/orreryData";
import { REPLAY_INTRO_EVENT } from "@/lib/motion";
import { OPEN_UNIVERSE_HUB_EVENT, SITE_INFO } from "@/lib/navigation";

const SECTOR_ICONS: Record<SectorNodeId, typeof Compass> = {
  events: Orbit,
  experiences: FlaskConical,
  about: Compass,
  sponsors: Handshake,
  team: Users,
  contact: Radio,
};

function toPixelPoint(xPct: number, yPct: number) {
  return { x: xPct * 10, y: yPct * 6.2 };
}

/**
 * NEBULA GENESIS Spatial Universe Homepage 6.0 (`/`).
 * Features:
 * - Living Canvas + SVG Genesis Singularity core with exploration progress arc
 * - 3-tier differential pointer parallax (far guide orbits, mid core, near nodes)
 * - Sculpted circular Planetary Event Worlds (left spiral) & Beacon Sectors (right arc)
 * - Autonomous ambient solar-wind whisper loop when idle
 * - Quantum Weaver live targeting ray + persistent cross-node bridges
 * - Void Eclipse Ley Lens, Harmonic Triad Locks, Anomaly Φ-04, Collapse Flare
 * - Above-the-fold compact Spatial Telemetry Lens at 1280x800 & 1440x900
 * - Dedicated Mobile-First Touch Deck (< 768px)
 */
export function NebulaGenesisHome() {
  const {
    exploredEventIds,
    discoveredSecrets,
    totalEventsCount,
    isIdle,
    emitCosmicPulse,
    setGravityWell,
    recordSecretDiscovery,
    prefetchEventSlug,
    reportInteraction,
  } = useUniverse();
  const { navigateWithWarp } = usePageTransition();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const weaverRayRef = useRef<SVGLineElement | null>(null);
  const flareTimerRef = useRef<number | null>(null);
  const wormholeTimerRef = useRef<number | null>(null);

  const [inspected, setInspected] = useState<InspectedSpatialTarget>({
    kind: "singularity",
  });
  const [ignitionStage, setIgnitionStage] = useState(0);
  const [flareActive, setFlareActive] = useState(false);
  const [eclipseMode, setEclipseMode] = useState(false);
  const [triadState, setTriadState] = useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ]);
  const [weaverMode, setWeaverMode] = useState(false);
  const [weaverAnchor, setWeaverAnchor] = useState<
    SpatialEventNode | SpatialSectorNode | null
  >(null);
  const [bridges, setBridges] = useState<FilamentBridge[]>([]);
  const [wormholeKey, setWormholeKey] = useState<string | null>(null);
  const [anomalyFound, setAnomalyFound] = useState(false);
  const [ambientPulseEventId, setAmbientPulseEventId] = useState<string | null>(
    null,
  );

  const triadCount = triadState.filter(Boolean).length;

  useEffect(() => {
    return () => {
      if (flareTimerRef.current !== null) {
        window.clearTimeout(flareTimerRef.current);
      }
      if (wormholeTimerRef.current !== null) {
        window.clearTimeout(wormholeTimerRef.current);
      }
      setGravityWell(null);
    };
  }, [setGravityWell]);

  // Autonomous Living Cosmos heartbeat: periodic soft filament whisper across worlds
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches || !isIdle) {
      return;
    }

    let stepIdx = 0;
    let clearTimer: number | null = null;
    const intervalId = window.setInterval(() => {
      if (document.hidden || motionQuery.matches) return;
      const evt = SPATIAL_EVENTS[stepIdx % SPATIAL_EVENTS.length];
      stepIdx += 1;
      if (!evt) return;
      setAmbientPulseEventId(evt.id);
      if (clearTimer !== null) window.clearTimeout(clearTimer);
      clearTimer = window.setTimeout(() => setAmbientPulseEventId(null), 2400);
    }, 5200);

    return () => {
      window.clearInterval(intervalId);
      if (clearTimer !== null) window.clearTimeout(clearTimer);
      setAmbientPulseEventId(null);
    };
  }, [isIdle]);

  // Smooth rAF 3-layer pointer parallax + live Quantum Weaver cursor targeting ray
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia("(pointer: fine)");

    let targetMx = 50;
    let targetMy = 48;
    let currMx = 50;
    let currMy = 48;
    let rafId: number | null = null;

    const canAnimate = () =>
      !motionQuery.matches &&
      finePointerQuery.matches &&
      window.innerWidth >= 768 &&
      !document.hidden;

    const applyVars = (mx: number, my: number) => {
      const nx = (mx - 50) / 50;
      const ny = (my - 50) / 50;
      stage.style.setProperty("--orrery-mx", `${mx.toFixed(1)}%`);
      stage.style.setProperty("--orrery-my", `${my.toFixed(1)}%`);
      stage.style.setProperty("--orrery-px-far", `${(nx * -5).toFixed(2)}px`);
      stage.style.setProperty("--orrery-py-far", `${(ny * -4).toFixed(2)}px`);
      stage.style.setProperty("--orrery-px-mid", `${(nx * -11).toFixed(2)}px`);
      stage.style.setProperty("--orrery-py-mid", `${(ny * -9).toFixed(2)}px`);
      stage.style.setProperty("--orrery-px-near", `${(nx * -18).toFixed(2)}px`);
      stage.style.setProperty("--orrery-py-near", `${(ny * -14).toFixed(2)}px`);

      if (weaverRayRef.current) {
        weaverRayRef.current.setAttribute("x2", (mx * 10).toFixed(1));
        weaverRayRef.current.setAttribute("y2", (my * 6.2).toFixed(1));
      }
    };

    const tick = () => {
      if (!canAnimate()) {
        rafId = null;
        return;
      }
      currMx += (targetMx - currMx) * 0.13;
      currMy += (targetMy - currMy) * 0.13;
      applyVars(currMx, currMy);

      if (Math.abs(targetMx - currMx) > 0.1 || Math.abs(targetMy - currMy) > 0.1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!canAnimate()) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetMx = Math.min(
        96,
        Math.max(4, ((event.clientX - rect.left) / rect.width) * 100),
      );
      targetMy = Math.min(
        96,
        Math.max(4, ((event.clientY - rect.top) / rect.height) * 100),
      );
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerLeave = () => {
      if (!canAnimate()) return;
      targetMx = 50;
      targetMy = 48;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMediaChange = () => {
      if (!canAnimate()) {
        [
          "--orrery-mx",
          "--orrery-my",
          "--orrery-px-far",
          "--orrery-py-far",
          "--orrery-px-mid",
          "--orrery-py-mid",
          "--orrery-px-near",
          "--orrery-py-near",
        ].forEach((prop) => stage.style.removeProperty(prop));
      }
    };

    stage.addEventListener("pointermove", onPointerMove, { passive: true });
    stage.addEventListener("pointerleave", onPointerLeave, { passive: true });
    motionQuery.addEventListener("change", onMediaChange);
    finePointerQuery.addEventListener("change", onMediaChange);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      motionQuery.removeEventListener("change", onMediaChange);
      finePointerQuery.removeEventListener("change", onMediaChange);
    };
  }, []);

  const getNormalizedCoords = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      ox: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      oy: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
    };
  };

  // Moment 1: Singularity 3-stage charge & Collapse Flare
  const handleIgniteSingularity = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      const { ox, oy } = getNormalizedCoords(e);
      reportInteraction(2000);
      setInspected({ kind: "singularity" });

      setIgnitionStage((prev) => {
        const next = prev >= 3 ? 1 : prev + 1;
        if (next === 3) {
          setFlareActive(true);
          emitCosmicPulse({
            originX: ox,
            originY: oy,
            accentColor: "#F97316",
            kind: "burst",
          });
          recordSecretDiscovery(
            "singularity-collapse-flare",
            "Singularity Collapse Flare",
            "Gravitational corona ruptured briefly in a radial plasma flare.",
            "#F97316",
          );
          if (flareTimerRef.current !== null) {
            window.clearTimeout(flareTimerRef.current);
          }
          flareTimerRef.current = window.setTimeout(() => {
            setFlareActive(false);
          }, 950);
        } else {
          emitCosmicPulse({
            originX: ox,
            originY: oy,
            accentColor: next === 2 ? "#E879F9" : "#38BDF8",
            kind: "pulse",
          });
        }
        return next;
      });
    },
    [emitCosmicPulse, recordSecretDiscovery, reportInteraction],
  );

  // Moment 3: Void Eclipse Ley Lens
  const handleToggleEclipse = useCallback(() => {
    reportInteraction(1400);
    setEclipseMode((prev) => {
      const next = !prev;
      if (next) {
        emitCosmicPulse({
          originX: 0.5,
          originY: 0.45,
          accentColor: "#A855F7",
          kind: "constellation-shift",
        });
        recordSecretDiscovery(
          "void-eclipse-alignment",
          "Void Eclipse Ley Lines",
          "Dark-matter lattice trajectories illuminated across Sector 01.",
          "#A855F7",
        );
      }
      return next;
    });
  }, [emitCosmicPulse, recordSecretDiscovery, reportInteraction]);

  // Moment 5: Harmonic Triad Lock
  const handleToggleTriad = useCallback(
    (index: 0 | 1 | 2, e: MouseEvent<HTMLButtonElement>) => {
      const { ox, oy } = getNormalizedCoords(e);
      reportInteraction(1400);
      setTriadState((prev) => {
        const copy: [boolean, boolean, boolean] = [...prev];
        copy[index] = !copy[index];
        const allLocked = copy[0] && copy[1] && copy[2];
        if (allLocked) {
          emitCosmicPulse({
            originX: ox,
            originY: oy,
            accentColor: "#E879F9",
            kind: "constellation-shift",
          });
          recordSecretDiscovery(
            "harmonic-triad-lock",
            "Orbital Triad Synchronized",
            "Ignition, Flux, and Resonance rings locked into harmonic phase.",
            "#E879F9",
          );
        } else {
          emitCosmicPulse({
            originX: ox,
            originY: oy,
            accentColor: "#38BDF8",
            kind: "pulse",
          });
        }
        return copy;
      });
    },
    [emitCosmicPulse, recordSecretDiscovery, reportInteraction],
  );

  // Moment 4: Inspect Hidden Rogue Anomaly Φ-04
  const handleInspectAnomaly = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      const { ox, oy } = getNormalizedCoords(e);
      reportInteraction(1600);
      setAnomalyFound(true);
      setInspected({ kind: "anomaly" });
      emitCosmicPulse({
        originX: ox,
        originY: oy,
        accentColor: "#22D3EE",
        kind: "pulse",
      });
      recordSecretDiscovery(
        "void-comet-intercept",
        "Anomaly Φ-04 Intercepted",
        "Decrypted rogue beacon carrying the ICT MARJ Genesis coordinates.",
        "#22D3EE",
      );
    },
    [emitCosmicPulse, recordSecretDiscovery, reportInteraction],
  );

  // Moment 2: Quantum Weaver Cross-Node Filament Bridge
  const linkTwoNodes = useCallback(
    (
      a: SpatialEventNode | SpatialSectorNode,
      b: SpatialEventNode | SpatialSectorNode,
      e: MouseEvent<HTMLElement>,
    ) => {
      if (a.key === b.key) return;
      const { ox, oy } = getNormalizedCoords(e);
      const p1 = toPixelPoint(a.xPct, a.yPct);
      const p2 = toPixelPoint(b.xPct, b.yPct);
      const bridgeId = [a.key, b.key].sort().join("--");
      setBridges((prev) => {
        if (prev.some((br) => br.id === bridgeId)) return prev;
        return [
          ...prev.slice(-5),
          {
            id: bridgeId,
            fromKey: a.key,
            toKey: b.key,
            x1: p1.x,
            y1: p1.y,
            x2: p2.x,
            y2: p2.y,
            color: a.accentColor,
          },
        ];
      });
      emitCosmicPulse({
        originX: ox,
        originY: oy,
        accentColor: "#38BDF8",
        kind: "constellation-shift",
      });
      recordSecretDiscovery(
        "binary-spectrum-resonance",
        "Binary Filament Bridge",
        "Persistent twin-frequency filament anchored across the cosmic field.",
        "#38BDF8",
      );
    },
    [emitCosmicPulse, recordSecretDiscovery],
  );

  // Moment 6: Supercharge Direct Wormhole Conduit
  const handleSuperchargeWarp = useCallback(
    (
      href: string,
      accent: string,
      secondary: string,
      e: MouseEvent<HTMLButtonElement>,
      nodeKey?: string,
    ) => {
      const { ox, oy } = getNormalizedCoords(e);
      reportInteraction(2000);
      if (nodeKey) {
        setWormholeKey(nodeKey);
        if (wormholeTimerRef.current !== null) {
          window.clearTimeout(wormholeTimerRef.current);
        }
        wormholeTimerRef.current = window.setTimeout(() => {
          setWormholeKey(null);
        }, 900);
      }
      emitCosmicPulse({
        originX: ox,
        originY: oy,
        accentColor: "#FB923C",
        kind: "burst",
      });
      recordSecretDiscovery(
        "wormhole-shortcut-conduit",
        "Direct Conduit Overdrive",
        "High-energy wormhole lane primed for direct sector traversal.",
        "#FB923C",
      );
      window.setTimeout(() => {
        navigateWithWarp(href, {
          originX: ox,
          originY: oy,
          accentColor: accent,
          secondaryColor: secondary,
        });
      }, 160);
    },
    [emitCosmicPulse, navigateWithWarp, recordSecretDiscovery, reportInteraction],
  );

  const handleWarpNavigate = useCallback(
    (
      href: string,
      accent: string,
      secondary: string,
      e: MouseEvent<HTMLElement>,
    ) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      const { ox, oy } = getNormalizedCoords(e);
      navigateWithWarp(href, {
        originX: ox,
        originY: oy,
        accentColor: accent,
        secondaryColor: secondary,
      });
    },
    [navigateWithWarp],
  );

  const handleWeaverButtonClick = useCallback(
    (
      node: SpatialEventNode | SpatialSectorNode,
      e: MouseEvent<HTMLButtonElement>,
    ) => {
      setInspected(node);
      reportInteraction(1200);
      if (!weaverAnchor) {
        setWeaverAnchor(node);
      } else if (weaverAnchor.key === node.key) {
        setWeaverAnchor(null);
      } else {
        linkTwoNodes(weaverAnchor, node, e);
        setWeaverAnchor(null);
      }
    },
    [linkTwoNodes, reportInteraction, weaverAnchor],
  );

  const handleNodeApproach = useCallback(
    (node: SpatialEventNode | SpatialSectorNode, el?: HTMLElement | null) => {
      setInspected(node);
      if (node.kind === "event") {
        prefetchEventSlug(node.slug);
      }
      if (el) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (!reduced) {
          const rect = el.getBoundingClientRect();
          setGravityWell({
            active: true,
            x: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
            y: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
            strength: 0.44,
            radius: 155,
            accentColor: node.accentColor,
          });
        }
      }
    },
    [prefetchEventSlug, setGravityWell],
  );

  const cycleInspectedEvent = useCallback(
    (dir: -1 | 1) => {
      reportInteraction(1000);
      const currentIdx =
        inspected.kind === "event"
          ? SPATIAL_EVENTS.findIndex((e) => e.id === inspected.id)
          : -1;
      const nextIdx =
        currentIdx === -1
          ? dir === 1
            ? 0
            : SPATIAL_EVENTS.length - 1
          : (currentIdx + dir + SPATIAL_EVENTS.length) % SPATIAL_EVENTS.length;
      const nextEvt = SPATIAL_EVENTS[nextIdx];
      if (nextEvt) {
        setInspected(nextEvt);
        prefetchEventSlug(nextEvt.slug);
      }
    },
    [inspected, prefetchEventSlug, reportInteraction],
  );

  const handleReplayIntro = useCallback(() => {
    window.dispatchEvent(new Event(REPLAY_INTRO_EVENT));
  }, []);

  const activeAccent = useMemo(() => {
    if (inspected.kind === "event" || inspected.kind === "sector") {
      return inspected.accentColor;
    }
    if (inspected.kind === "anomaly") return "#22D3EE";
    return "#F97316";
  }, [inspected]);

  const dockTarget = useMemo(() => {
    if (inspected.kind === "sector") {
      return {
        badge: inspected.code,
        status: inspected.statusTag,
        title: inspected.headline,
        description: inspected.description,
        href: inspected.href,
        cta: inspected.ctaLabel,
        accent: inspected.accentColor,
        secondary: inspected.secondaryColor,
        key: inspected.key,
      };
    }
    if (inspected.kind === "event") {
      return {
        badge: `${inspected.code} // CONFIRMED EVENT`,
        status: "DETAILS TBA",
        title: inspected.name,
        description: `Confirmed event portal in the ${SITE_INFO.name} Constellation (${SITE_INFO.institution}). Official format, timings, and rules will publish soon.`,
        href: inspected.href,
        cta: `Enter ${inspected.name}`,
        accent: inspected.accentColor,
        secondary: inspected.secondaryColor,
        key: inspected.key,
      };
    }
    if (inspected.kind === "anomaly") {
      return {
        badge: "ANOMALY // Φ-04",
        status: anomalyFound ? "DECRYPTED" : "UNCATALOGUED",
        title: "NEBULA GENESIS Origin Signal",
        description: `${SITE_INFO.institution} orbital beacon locked across six Universe Sectors and eight confirmed competitions.`,
        href: "/universe",
        cta: "Explore Universe",
        accent: "#22D3EE",
        secondary: "#A855F7",
        key: "anomaly",
      };
    }
    return {
      badge: "SECTOR 01 // GENESIS CORE",
      status: SITE_INFO.datesLabel,
      title: `${SITE_INFO.name} — ${SITE_INFO.theme}`,
      description: `${SITE_INFO.subtitle} Approach any celestial node to transfer energy, or charge the Central Core 3× for a plasma flare.`,
      href: "/events",
      cta: "Explore Events",
      accent: "#F97316",
      secondary: "#A855F7",
      key: "singularity",
    };
  }, [anomalyFound, inspected]);

  return (
    <section
      id="nebula-orrery"
      aria-labelledby="nebula-home-title"
      className={`section-anchor relative z-10 min-h-[calc(100svh-4.5rem)] w-full overflow-x-clip transition-colors duration-700 ${
        eclipseMode ? "bg-[#020309]/88" : "bg-transparent"
      }`}
    >
      {/* Sleek Edge-Integrated Origin Crest + Atmospheric Instrument Capsules */}
      <div className="relative z-20 mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 pt-3 pb-1.5 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1
            id="nebula-home-title"
            className="akriti-title-sheen font-display text-2xl font-extrabold tracking-[0.04em] sm:text-[1.75rem] lg:text-[2rem]"
          >
            {SITE_INFO.name}
          </h1>
          <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-sky-300/90">
            {SITE_INFO.theme} {"//"} {SITE_INFO.institution}
          </span>
          <span className="hidden sm:inline-block rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] tracking-[0.14em] text-white/75">
            {SITE_INFO.datesLabel}
          </span>
        </div>

        {/* Desktop & Tablet Compact Atmospheric Capsules */}
        <div className="hidden md:flex flex-wrap items-center gap-1.5">
          <div
            role="group"
            aria-label="Harmonic Frequency Triad Locks"
            className="flex items-center gap-1 rounded-full border border-white/10 bg-[#050814]/80 p-1 backdrop-blur-md"
          >
            {(["IGN", "FLUX", "RES"] as const).map((shortLabel, idx) => {
              const locked = triadState[idx as 0 | 1 | 2];
              return (
                <button
                  key={shortLabel}
                  type="button"
                  onClick={(e) => handleToggleTriad(idx as 0 | 1 | 2, e)}
                  aria-pressed={locked}
                  aria-label={`Toggle Harmonic Lock ${shortLabel}`}
                  className={`min-h-8 rounded-full px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                    locked
                      ? "bg-fuchsia-500/25 text-fuchsia-100 border border-fuchsia-400/50"
                      : "text-white/60 hover:text-white border border-transparent"
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleToggleEclipse}
            aria-pressed={eclipseMode}
            className={`min-h-10 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer backdrop-blur-md ${
              eclipseMode
                ? "border-purple-400/60 bg-purple-500/20 text-purple-100"
                : "border-white/15 bg-[#050814]/70 text-white/80 hover:border-purple-400/40"
            }`}
          >
            <Eye className="h-3.5 w-3.5 text-purple-300" aria-hidden="true" />
            <span>Eclipse Lens</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setWeaverMode((prev) => !prev);
              setWeaverAnchor(null);
            }}
            aria-pressed={weaverMode}
            className={`min-h-10 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer backdrop-blur-md ${
              weaverMode
                ? "border-sky-400/70 bg-sky-500/25 text-sky-100"
                : "border-white/15 bg-[#050814]/70 text-white/80 hover:border-sky-400/40"
            }`}
          >
            <Link2 className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
            <span>{weaverMode ? "Weaving..." : "Weaver"}</span>
          </button>

          <button
            type="button"
            onClick={handleReplayIntro}
            className="focus-ring-nebula min-h-10 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#050814]/70 px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] uppercase text-white/75 hover:border-white/35 hover:text-white transition-colors motion-reduce:hidden cursor-pointer backdrop-blur-md"
          >
            <RotateCw className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
            <span>Replay Intro</span>
          </button>
        </div>
      </div>

      {/* DESKTOP & TABLET TRI-DEPTH SPATIAL ORRERY STAGE (md+) */}
      <div className="hidden md:block">
        <div
          ref={stageRef}
          className="relative mx-auto max-w-[1440px] h-[470px] lg:h-[485px] xl:h-[550px] overflow-hidden"
        >
          {/* Reactive Cursor Radial Glow Field */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{
              background: `radial-gradient(640px circle at var(--orrery-mx, ${SINGULARITY_POS.xPct}%) var(--orrery-my, ${SINGULARITY_POS.yPct}%), ${activeAccent}22, transparent 62%)`,
            }}
          />

          {/* Subtle Left / Right Wing Coordinates */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-6 lg:left-8 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] uppercase text-sky-300/70"
          >
            <Sparkles className="h-3 w-3" />
            <span>8 EVENT WORLDS</span>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 right-6 lg:right-8 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] uppercase text-purple-300/70"
          >
            <span>6 UNIVERSE SECTORS</span>
            <Orbit className="h-3 w-3" />
          </div>

          {weaverMode && (
            <div
              role="status"
              className="pointer-events-none absolute top-9 left-1/2 -translate-x-1/2 z-30 rounded-full border border-sky-400/50 bg-[#050A18]/92 px-4 py-1 font-mono text-[10px] tracking-[0.14em] text-sky-200 backdrop-blur-md"
            >
              {weaverAnchor
                ? `WEAVER: Select target node to link with ${weaverAnchor.kind === "event" ? weaverAnchor.name : weaverAnchor.label}`
                : "QUANTUM WEAVER ACTIVE: Click any two celestial nodes to weave a bridge"}
            </div>
          )}

          {/* Far & Mid Depth Plane: SVG Spatial Field & Singularity Core */}
          <div
            className="absolute inset-0 will-change-transform motion-reduce:transform-none"
            style={{
              transform:
                "translate3d(var(--orrery-px-far, 0px), var(--orrery-py-far, 0px), 0)",
            }}
          >
            <OrreryFieldSVG
              inspected={inspected}
              eclipseMode={eclipseMode}
              wormholeKey={wormholeKey}
              triadCount={triadCount}
              exploredEventIds={exploredEventIds}
              ambientPulseEventId={ambientPulseEventId}
              weaverAnchor={weaverAnchor}
              weaverRayRef={weaverRayRef}
              bridges={bridges}
            />
          </div>

          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform motion-reduce:transform-none"
            style={{
              transform:
                "translate3d(var(--orrery-px-mid, 0px), var(--orrery-py-mid, 0px), 0)",
            }}
          >
            <div
              className="pointer-events-auto absolute z-20 -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${SINGULARITY_POS.xPct}%`,
                top: `${SINGULARITY_POS.yPct}%`,
              }}
            >
              <GenesisSingularity
                ignitionStage={ignitionStage}
                flareActive={flareActive}
                eclipseMode={eclipseMode}
                triadCount={triadCount}
                exploredCount={exploredEventIds.length}
                totalEventsCount={totalEventsCount}
                activeAccent={activeAccent}
                isSelected={inspected.kind === "singularity"}
                onIgnite={handleIgniteSingularity}
                onInspect={() => setInspected({ kind: "singularity" })}
              />
            </div>
          </div>

          {/* Near Depth Plane: Sculpted 8 Planetary Event Worlds + 6 Sector Beacons + Anomaly Φ-04 */}
          <div
            className="relative h-full w-full will-change-transform motion-reduce:transform-none"
            style={{
              transform:
                "translate3d(var(--orrery-px-near, 0px), var(--orrery-py-near, 0px), 0)",
            }}
          >
            {/* LEFT CONSTELLATION: 8 CIRCULAR PLANETARY EVENT WORLDS */}
            {SPATIAL_EVENTS.map((evt) => {
              const isSelected =
                inspected.kind === "event" && inspected.id === evt.id;
              const isExplored = exploredEventIds.includes(evt.id);
              const isAnchored = weaverAnchor?.key === evt.key;
              const isPulsing = ambientPulseEventId === evt.id;

              const orbClasses = `focus-ring-nebula group relative flex flex-col items-center cursor-pointer transition-transform duration-300 ${
                isSelected || isAnchored ? "scale-110" : "hover:scale-108"
              }`;

              const innerContent = (
                <>
                  <div
                    className={`relative flex h-11 w-11 lg:h-12 lg:w-12 items-center justify-center rounded-full border p-1.5 backdrop-blur-md transition-all duration-300 ${
                      isAnchored
                        ? "border-sky-300 bg-sky-500/25"
                        : isSelected
                          ? "border-white/75 bg-[#081024]/95"
                          : isExplored
                            ? "border-sky-400/60 bg-[#060D20]/90"
                            : isPulsing
                              ? "border-white/50 bg-[#070E22]/90"
                              : "border-white/20 bg-[#050916]/85 group-hover:border-white/55"
                    }`}
                    style={
                      isSelected || isAnchored || isExplored
                        ? { boxShadow: `0 0 22px -4px ${evt.accentColor}` }
                        : undefined
                    }
                  >
                    <EventMotif
                      motif={evt.motif}
                      primaryColor={evt.accentColor}
                      secondaryColor={evt.secondaryColor}
                      className="h-full w-full"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -top-1 -right-1 rounded-full bg-[#040712] border border-white/15 px-1 font-mono text-[8px] leading-tight"
                      style={{ color: evt.accentColor }}
                    >
                      {evt.code.replace("EVT-", "")}
                    </span>
                  </div>
                  <span className="mt-1 rounded-full bg-[#04060E]/80 px-2 py-0.5 font-display text-[11px] font-semibold leading-tight text-white/95 backdrop-blur-sm whitespace-nowrap shadow-sm border border-white/[0.06]">
                    {evt.name}
                  </span>
                </>
              );

              return (
                <div
                  key={evt.key}
                  className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${evt.xPct}%`, top: `${evt.yPct}%` }}
                >
                  {weaverMode ? (
                    <button
                      type="button"
                      onMouseEnter={(e) => handleNodeApproach(evt, e.currentTarget)}
                      onMouseLeave={() => setGravityWell(null)}
                      onFocus={(e) => handleNodeApproach(evt, e.currentTarget)}
                      onClick={(e) => handleWeaverButtonClick(evt, e)}
                      aria-label={`Weave filament using ${evt.name}`}
                      className={orbClasses}
                    >
                      {innerContent}
                    </button>
                  ) : (
                    <Link
                      href={evt.href}
                      onMouseEnter={(e) => handleNodeApproach(evt, e.currentTarget)}
                      onMouseLeave={() => setGravityWell(null)}
                      onFocus={(e) => handleNodeApproach(evt, e.currentTarget)}
                      onClick={(e) =>
                        handleWarpNavigate(
                          evt.href,
                          evt.accentColor,
                          evt.secondaryColor,
                          e,
                        )
                      }
                      aria-label={`${evt.code}: ${evt.name} — Open event portal`}
                      className={orbClasses}
                    >
                      {innerContent}
                    </Link>
                  )}
                </div>
              );
            })}

            {/* RIGHT ORBIT: 6 SCULPTED BEACON DESTINATION PORTALS */}
            {SPATIAL_SECTORS.map((sec) => {
              const Icon = SECTOR_ICONS[sec.id];
              const isSelected =
                inspected.kind === "sector" && inspected.id === sec.id;
              const isAnchored = weaverAnchor?.key === sec.key;

              const sectorClasses = `focus-ring-nebula group relative flex flex-col items-center cursor-pointer transition-transform duration-300 ${
                isSelected || isAnchored ? "scale-110" : "hover:scale-108"
              }`;

              const innerContent = (
                <>
                  <div
                    className={`relative flex h-11 w-11 items-center justify-center rounded-2xl border backdrop-blur-md transition-all duration-300 ${
                      isAnchored
                        ? "border-sky-300 bg-sky-500/25 rotate-45"
                        : isSelected
                          ? "border-white/75 bg-[#081024]/95 rotate-45"
                          : "border-white/22 bg-[#050916]/88 rotate-45 group-hover:border-white/55"
                    }`}
                    style={
                      isSelected || isAnchored
                        ? { boxShadow: `0 0 24px -4px ${sec.accentColor}` }
                        : undefined
                    }
                  >
                    <Icon
                      className="h-4 w-4 -rotate-45"
                      style={{ color: sec.accentColor }}
                      aria-hidden="true"
                    />
                  </div>
                  <span className="mt-1.5 rounded-full bg-[#04060E]/82 px-2.5 py-0.5 font-display text-[11px] lg:text-xs font-bold text-white whitespace-nowrap border border-white/[0.08]">
                    {sec.label}
                  </span>
                </>
              );

              return (
                <div
                  key={sec.key}
                  className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                  style={{ left: `${sec.xPct}%`, top: `${sec.yPct}%` }}
                >
                  {weaverMode ? (
                    <button
                      type="button"
                      onMouseEnter={(e) => handleNodeApproach(sec, e.currentTarget)}
                      onMouseLeave={() => setGravityWell(null)}
                      onFocus={(e) => handleNodeApproach(sec, e.currentTarget)}
                      onClick={(e) => handleWeaverButtonClick(sec, e)}
                      aria-label={`Weave filament using ${sec.label}`}
                      className={sectorClasses}
                    >
                      {innerContent}
                    </button>
                  ) : (
                    <Link
                      href={sec.href}
                      onMouseEnter={(e) => handleNodeApproach(sec, e.currentTarget)}
                      onMouseLeave={() => setGravityWell(null)}
                      onFocus={(e) => handleNodeApproach(sec, e.currentTarget)}
                      onClick={(e) =>
                        handleWarpNavigate(
                          sec.href,
                          sec.accentColor,
                          sec.secondaryColor,
                          e,
                        )
                      }
                      aria-label={`${sec.label} (${sec.cosmicName}) — Navigate to ${sec.href}`}
                      className={sectorClasses}
                    >
                      {innerContent}
                    </Link>
                  )}
                </div>
              );
            })}

            {/* Hidden Uncatalogued Rogue Anomaly Φ-04 */}
            <div
              className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
              style={{
                left: `${ANOMALY_POS.xPct}%`,
                top: `${ANOMALY_POS.yPct}%`,
              }}
            >
              <button
                type="button"
                onClick={handleInspectAnomaly}
                onFocus={() => setInspected({ kind: "anomaly" })}
                aria-label="Inspect uncatalogued spatial anomaly Phi-04"
                className={`focus-ring-nebula min-h-10 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.16em] uppercase transition-all duration-300 cursor-pointer ${
                  anomalyFound || eclipseMode
                    ? "border-cyan-400/55 bg-cyan-500/15 text-cyan-200 opacity-100"
                    : "border-cyan-400/25 bg-[#050A18]/75 text-cyan-300/70 opacity-65 hover:opacity-100 hover:border-cyan-400/60"
                }`}
              >
                <Radio className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                <span>Φ-04</span>
              </button>
            </div>
          </div>
        </div>

        {/* Sleek Single-Row Docked Spatial Lens Capsule (Fits Above Fold @ 1280x800 & 1440x900) */}
        <div className="relative z-20 mx-auto max-w-6xl px-5 pb-4 xl:pb-6">
          <div className="rounded-3xl border border-white/12 bg-[#050916]/88 backdrop-blur-md px-5 py-3 shadow-[0_18px_50px_rgba(0,0,0,0.5)]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="min-w-0 max-w-xl">
                <div className="flex flex-wrap items-center gap-2 mb-0.5">
                  <span
                    className="font-mono text-[10px] tracking-[0.18em] uppercase"
                    style={{ color: dockTarget.accent }}
                  >
                    {dockTarget.badge}
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/[0.04] px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] text-white/75">
                    {dockTarget.status}
                  </span>
                </div>
                <h2 className="font-display text-base lg:text-lg font-bold text-white truncate">
                  {dockTarget.title}
                </h2>
                <p className="mt-0.5 text-xs leading-snug text-[var(--text-secondary)] line-clamp-2">
                  {dockTarget.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {/* Interactive Event Constellation Cycle Stepper */}
                <div
                  role="group"
                  aria-label="Cycle through eight confirmed event worlds"
                  className="inline-flex items-center rounded-xl border border-white/10 bg-white/[0.03] p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => cycleInspectedEvent(-1)}
                    aria-label="Inspect previous event world"
                    className="focus-ring-nebula min-h-9 min-w-9 inline-flex items-center justify-center rounded-lg text-white/75 hover:bg-white/[0.08] hover:text-white cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="px-2 font-mono text-[10px] tracking-[0.12em] text-white/70">
                    EVENTS {exploredEventIds.length}/{totalEventsCount} · SECRETS{" "}
                    {discoveredSecrets.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => cycleInspectedEvent(1)}
                    aria-label="Inspect next event world"
                    className="focus-ring-nebula min-h-9 min-w-9 inline-flex items-center justify-center rounded-lg text-white/75 hover:bg-white/[0.08] hover:text-white cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={(e) =>
                    handleSuperchargeWarp(
                      dockTarget.href,
                      dockTarget.accent,
                      dockTarget.secondary,
                      e,
                      dockTarget.key,
                    )
                  }
                  className="focus-ring-nebula min-h-10 inline-flex items-center gap-1.5 rounded-xl border border-orange-400/35 bg-orange-500/12 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-orange-200 hover:bg-orange-500/22 transition-colors cursor-pointer"
                >
                  <Flame className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
                  <span>Supercharge Conduit</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new CustomEvent(OPEN_UNIVERSE_HUB_EVENT))
                  }
                  className="focus-ring-nebula min-h-10 inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-white/85 hover:border-white/30 transition-colors cursor-pointer"
                >
                  <Compass className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                  <span>Hub</span>
                </button>

                <Link
                  href={dockTarget.href}
                  onClick={(e) =>
                    handleWarpNavigate(
                      dockTarget.href,
                      dockTarget.accent,
                      dockTarget.secondary,
                      e,
                    )
                  }
                  className="focus-ring-nebula min-h-10 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-white transition-all hover:brightness-110"
                  style={{
                    background: `linear-gradient(120deg, ${dockTarget.accent}, ${dockTarget.secondary})`,
                  }}
                >
                  <span>{dockTarget.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DEDICATED MOBILE-FIRST TOUCH CONSTELLATION DECK (< md) */}
      <MobileCosmosDeck
        ignitionStage={ignitionStage}
        flareActive={flareActive}
        eclipseMode={eclipseMode}
        triadState={triadState}
        anomalyFound={anomalyFound}
        bridgesCount={bridges.length}
        discoveredCount={discoveredSecrets.length}
        exploredCount={exploredEventIds.length}
        exploredEventIds={exploredEventIds}
        totalEventsCount={totalEventsCount}
        onIgniteSingularity={handleIgniteSingularity}
        onToggleEclipse={handleToggleEclipse}
        onToggleTriad={handleToggleTriad}
        onInspectAnomaly={handleInspectAnomaly}
        onTriggerWeaverSample={(sec, evt, e) => linkTwoNodes(sec, evt, e)}
        onSuperchargeWarp={(href, accent, secondary, e) =>
          handleSuperchargeWarp(href, accent, secondary, e)
        }
        onWarpNavigate={handleWarpNavigate}
        onReplayIntro={handleReplayIntro}
      />
    </section>
  );
}
