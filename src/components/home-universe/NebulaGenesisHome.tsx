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
 * NEBULA GENESIS Spatial Universe Homepage (`/`).
 * Desktop/Tablet (`md+`): Interactive central Genesis Singularity surrounded by
 * sweeping 8-Event Constellation Arc (left) and 6-Sector Destination Portals (right),
 * reactive SVG energy conduits, pointer perspective field, Eclipse Ley Lens,
 * Quantum Weaver cross-linking, Harmonic Triad tuner, Rogue Anomaly Φ-04,
 * and Singularity Collapse flare.
 * Mobile (`< md`): Dedicated touch celestial exploration deck (`MobileCosmosDeck`).
 */
export function NebulaGenesisHome() {
  const {
    exploredEventIds,
    discoveredSecrets,
    totalEventsCount,
    emitCosmicPulse,
    setGravityWell,
    recordSecretDiscovery,
    prefetchEventSlug,
    reportInteraction,
  } = useUniverse();
  const { navigateWithWarp } = usePageTransition();

  const stageRef = useRef<HTMLDivElement | null>(null);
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

  // Smooth rAF desktop pointer perspective & nebula spotlight (disabled under touch & reduced-motion)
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
      const px = ((mx - 50) / 50) * -12;
      const py = ((my - 50) / 50) * -10;
      stage.style.setProperty("--orrery-mx", `${mx.toFixed(1)}%`);
      stage.style.setProperty("--orrery-my", `${my.toFixed(1)}%`);
      stage.style.setProperty("--orrery-px", `${px.toFixed(2)}px`);
      stage.style.setProperty("--orrery-py", `${py.toFixed(2)}px`);
    };

    const tick = () => {
      if (!canAnimate()) {
        rafId = null;
        return;
      }
      currMx += (targetMx - currMx) * 0.12;
      currMy += (targetMy - currMy) * 0.12;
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
        stage.style.removeProperty("--orrery-mx");
        stage.style.removeProperty("--orrery-my");
        stage.style.removeProperty("--orrery-px");
        stage.style.removeProperty("--orrery-py");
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

  // Moment 4: Intercept Hidden Rogue Anomaly Φ-04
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
            strength: 0.42,
            radius: 150,
            accentColor: node.accentColor,
          });
        }
      }
    },
    [prefetchEventSlug, setGravityWell],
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
        description: `Official event portal inside the ${SITE_INFO.name} Constellation at ${SITE_INFO.institution}. Verified format, schedule, and venue will appear once published.`,
        href: inspected.href,
        cta: `Enter ${inspected.name}`,
        accent: inspected.accentColor,
        secondary: inspected.secondaryColor,
        key: inspected.key,
      };
    }
    if (inspected.kind === "anomaly") {
      return {
        badge: "DEEP-FIELD ANOMALY // Φ-04",
        status: anomalyFound ? "SIGNAL DECRYPTED" : "UNCATALOGUED",
        title: "NEBULA GENESIS Coordinate Beacon",
        description: `${SITE_INFO.institution} Technical Festival orbital anchor. Coordinates aligned across six Universe Sectors and eight confirmed competitions.`,
        href: "/universe",
        cta: "Explore Festival Universe",
        accent: "#22D3EE",
        secondary: "#A855F7",
        key: "anomaly",
      };
    }
    return {
      badge: "SECTOR 01 // GENESIS SINGULARITY",
      status: SITE_INFO.datesLabel,
      title: `${SITE_INFO.name} — ${SITE_INFO.theme}`,
      description: `${SITE_INFO.subtitle} Hover or focus any orbital world to transfer energy; click the Central Singularity 3× to ignite a plasma flare.`,
      href: "/events",
      cta: "Explore Event Constellation",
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
      {/* Top Unified Origin Strip (Single <h1> Across All Viewports) */}
      <div className="relative z-20 mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] bg-[#04060D]/45 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-block h-2 w-2 rounded-full bg-orange-400 shadow-[0_0_10px_#F97316]"
              aria-hidden="true"
            />
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-sky-300">
              {SITE_INFO.institution} {"//"} {SITE_INFO.theme}
            </span>
          </div>

          <div className="flex items-baseline gap-3">
            <h1
              id="nebula-home-title"
              className="akriti-title-sheen font-display text-2xl font-extrabold tracking-[0.04em] sm:text-3xl lg:text-[2rem]"
            >
              {SITE_INFO.name}
            </h1>
            <span className="hidden sm:inline-block rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] tracking-[0.16em] text-white/75">
              {SITE_INFO.datesLabel}
            </span>
          </div>
        </div>

        {/* Desktop & Tablet Spatial Instrument Controls */}
        <div className="hidden md:flex flex-wrap items-center gap-2">
          {/* Moment 5: Harmonic Triad Lock Pills */}
          <div
            role="group"
            aria-label="Harmonic Frequency Triad Locks"
            className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#050814]/80 p-1"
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
                  className={`min-h-9 rounded-lg px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] uppercase transition-colors cursor-pointer ${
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

          {/* Moment 3: Void Eclipse Ley Lens */}
          <button
            type="button"
            onClick={handleToggleEclipse}
            aria-pressed={eclipseMode}
            className={`min-h-11 inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors cursor-pointer ${
              eclipseMode
                ? "border-purple-400/60 bg-purple-500/20 text-purple-100"
                : "border-white/15 bg-white/[0.04] text-white/80 hover:border-purple-400/40"
            }`}
          >
            <Eye className="h-3.5 w-3.5 text-purple-300" aria-hidden="true" />
            <span>Eclipse Lens</span>
          </button>

          {/* Moment 2: Quantum Weaver Mode */}
          <button
            type="button"
            onClick={() => {
              setWeaverMode((prev) => !prev);
              setWeaverAnchor(null);
            }}
            aria-pressed={weaverMode}
            className={`min-h-11 inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors cursor-pointer ${
              weaverMode
                ? "border-sky-400/70 bg-sky-500/25 text-sky-100"
                : "border-white/15 bg-white/[0.04] text-white/80 hover:border-sky-400/40"
            }`}
          >
            <Link2 className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
            <span>{weaverMode ? "Weaving..." : "Weaver"}</span>
          </button>

          <button
            type="button"
            onClick={handleReplayIntro}
            className="focus-ring-nebula min-h-11 inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 font-mono text-[10px] tracking-[0.16em] uppercase text-white/75 hover:border-white/35 hover:text-white transition-colors motion-reduce:hidden cursor-pointer"
          >
            <RotateCw className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
            <span>Replay Intro</span>
          </button>
        </div>
      </div>

      {/* DESKTOP & TABLET SPATIAL ORRERY ENVIRONMENT (md+) */}
      <div className="hidden md:block">
        <div
          ref={stageRef}
          className="relative mx-auto max-w-[1440px] h-[510px] lg:h-[520px] xl:h-[585px] overflow-hidden"
        >
          {/* Reactive Cursor Nebula Spotlight Field */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{
              background: `radial-gradient(620px circle at var(--orrery-mx, ${SINGULARITY_POS.xPct}%) var(--orrery-my, ${SINGULARITY_POS.yPct}%), ${activeAccent}1F, transparent 62%)`,
            }}
          />

          {/* Subtle Left / Right Wing Coordinates */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-6 lg:left-8 flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] uppercase text-sky-300/75"
          >
            <Sparkles className="h-3 w-3" />
            <span>LEFT CONSTELLATION // 8 EVENT WORLDS</span>
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-6 lg:right-8 flex items-center gap-2 font-mono text-[10px] tracking-[0.22em] uppercase text-purple-300/75"
          >
            <span>RIGHT ORBIT // 6 UNIVERSE SECTORS</span>
            <Orbit className="h-3 w-3" />
          </div>

          {weaverMode && (
            <div
              role="status"
              className="pointer-events-none absolute top-11 left-1/2 -translate-x-1/2 z-30 rounded-full border border-sky-400/50 bg-[#050A18]/90 px-4 py-1.5 font-mono text-[11px] tracking-[0.14em] text-sky-200 backdrop-blur-md"
            >
              {weaverAnchor
                ? `WEAVER: Select second node to link with ${weaverAnchor.kind === "event" ? weaverAnchor.name : weaverAnchor.label}`
                : "QUANTUM WEAVER ACTIVE: Click any two nodes to weave a filament"}
            </div>
          )}

          {/* Subtle Pointer-Parallax Layer Holding SVG Conduits, Singularity & Celestial Portals */}
          <div
            className="relative h-full w-full will-change-transform motion-reduce:transform-none"
            style={{
              transform:
                "translate3d(var(--orrery-px, 0px), var(--orrery-py, 0px), 0)",
            }}
          >
            <OrreryFieldSVG
              inspected={inspected}
              eclipseMode={eclipseMode}
              wormholeKey={wormholeKey}
              triadCount={triadCount}
              bridges={bridges}
            />

            {/* Central Genesis Singularity */}
            <div
              className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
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
                activeAccent={activeAccent}
                isSelected={inspected.kind === "singularity"}
                onIgnite={handleIgniteSingularity}
                onInspect={() => setInspected({ kind: "singularity" })}
              />
            </div>

            {/* LEFT CONSTELLATION: 8 CONFIRMED EVENT WORLDS */}
            {SPATIAL_EVENTS.map((evt) => {
              const isSelected =
                inspected.kind === "event" && inspected.id === evt.id;
              const isAnchored = weaverAnchor?.key === evt.key;
              const nodeClassName = `focus-ring-nebula group relative flex items-center gap-2 rounded-2xl border px-2.5 py-1.5 backdrop-blur-md transition-all duration-300 cursor-pointer ${
                isAnchored
                  ? "border-sky-300 bg-sky-500/25 scale-105"
                  : isSelected
                    ? "border-white/45 bg-[#081024]/95 scale-105"
                    : "border-white/12 bg-[#050916]/82 hover:border-white/35 hover:scale-105"
              }`;
              const nodeStyle = isSelected
                ? { boxShadow: `0 0 24px -6px ${evt.accentColor}` }
                : undefined;
              const innerContent = (
                <>
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#040712] p-1"
                    style={{ borderColor: `${evt.accentColor}55` }}
                  >
                    <EventMotif
                      motif={evt.motif}
                      primaryColor={evt.accentColor}
                      secondaryColor={evt.secondaryColor}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="hidden lg:flex flex-col text-left max-w-[138px]">
                    <span
                      className="font-mono text-[9px] leading-none tracking-[0.16em]"
                      style={{ color: evt.accentColor }}
                    >
                      {evt.code}
                    </span>
                    <span className="mt-0.5 truncate font-display text-xs font-semibold text-white">
                      {evt.name}
                    </span>
                  </div>
                  <span className="lg:hidden font-display text-[11px] leading-tight font-semibold text-white max-w-[118px] text-left">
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
                      className={nodeClassName}
                      style={nodeStyle}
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
                      className={nodeClassName}
                      style={nodeStyle}
                    >
                      {innerContent}
                    </Link>
                  )}
                </div>
              );
            })}

            {/* RIGHT ORBIT: 6 DESTINATION PORTALS (Events, Experiences, About AKRITI, Sponsors, Team, Contact) */}
            {SPATIAL_SECTORS.map((sec) => {
              const Icon = SECTOR_ICONS[sec.id];
              const isSelected =
                inspected.kind === "sector" && inspected.id === sec.id;
              const isAnchored = weaverAnchor?.key === sec.key;
              const nodeClassName = `focus-ring-nebula group relative flex items-center gap-2.5 rounded-2xl border px-3 py-2 backdrop-blur-md transition-all duration-300 cursor-pointer ${
                isAnchored
                  ? "border-sky-300 bg-sky-500/25 scale-105"
                  : isSelected
                    ? "border-white/45 bg-[#081024]/95 scale-105"
                    : "border-white/15 bg-[#050916]/84 hover:border-white/40 hover:scale-105"
              }`;
              const nodeStyle = isSelected
                ? { boxShadow: `0 0 26px -6px ${sec.accentColor}` }
                : undefined;
              const innerContent = (
                <>
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border"
                    style={{
                      borderColor: `${sec.accentColor}55`,
                      backgroundColor: `${sec.accentColor}1A`,
                    }}
                  >
                    <Icon
                      className="h-4 w-4"
                      style={{ color: sec.accentColor }}
                      aria-hidden="true"
                    />
                  </span>
                  <div className="flex flex-col text-left">
                    <span
                      className="font-mono text-[9px] leading-none tracking-[0.16em] uppercase"
                      style={{ color: sec.accentColor }}
                    >
                      {sec.code}
                    </span>
                    <span className="mt-0.5 whitespace-nowrap font-display text-xs lg:text-sm font-bold text-white">
                      {sec.label}
                    </span>
                  </div>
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
                      className={nodeClassName}
                      style={nodeStyle}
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
                      className={nodeClassName}
                      style={nodeStyle}
                    >
                      {innerContent}
                    </Link>
                  )}
                </div>
              );
            })}

            {/* Moment 4: Uncatalogued Drifting Rogue Anomaly Φ-04 */}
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
                className={`focus-ring-nebula min-h-11 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-all duration-300 cursor-pointer ${
                  anomalyFound || eclipseMode
                    ? "border-cyan-400/55 bg-cyan-500/15 text-cyan-200 opacity-100"
                    : "border-cyan-400/20 bg-[#050A18]/75 text-cyan-300/65 opacity-60 hover:opacity-100 hover:border-cyan-400/60"
                }`}
              >
                <Radio className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                <span>Φ-04</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Docked Spatial Lens Telemetry Panel (Desktop & Tablet) */}
        <div className="relative z-20 mx-auto max-w-6xl px-6 pb-6 xl:pb-8">
          <div className="rounded-3xl border border-white/12 bg-[#050916]/88 backdrop-blur-md px-6 py-4 shadow-[0_18px_60px_rgba(0,0,0,0.5)]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                  <span
                    className="font-mono text-[10px] tracking-[0.2em] uppercase"
                    style={{ color: dockTarget.accent }}
                  >
                    {dockTarget.badge}
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] tracking-[0.14em] text-white/75">
                    {dockTarget.status}
                  </span>
                </div>
                <h2 className="font-display text-lg lg:text-xl font-bold text-white">
                  {dockTarget.title}
                </h2>
                <p className="mt-1 text-xs lg:text-sm leading-relaxed text-[var(--text-secondary)]">
                  {dockTarget.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <span className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-[10px] tracking-[0.14em] text-white/70">
                  EVENTS {exploredEventIds.length}/{totalEventsCount} · SECRETS{" "}
                  {discoveredSecrets.length}
                </span>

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
                  className="focus-ring-nebula min-h-11 inline-flex items-center gap-1.5 rounded-xl border border-orange-400/35 bg-orange-500/12 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-orange-200 hover:bg-orange-500/22 transition-colors cursor-pointer"
                >
                  <Flame className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
                  <span>Supercharge Conduit</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(new CustomEvent(OPEN_UNIVERSE_HUB_EVENT))
                  }
                  className="focus-ring-nebula min-h-11 inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-white/85 hover:border-white/30 transition-colors cursor-pointer"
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
                  className="focus-ring-nebula min-h-11 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs lg:text-sm font-semibold text-white transition-all hover:brightness-110"
                  style={{
                    background: `linear-gradient(120deg, ${dockTarget.accent}, ${dockTarget.secondary})`,
                  }}
                >
                  <span>{dockTarget.cta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* DEDICATED MOBILE & TOUCH EXPLORATION COMPOSITION (< md) */}
      <MobileCosmosDeck
        ignitionStage={ignitionStage}
        flareActive={flareActive}
        eclipseMode={eclipseMode}
        triadState={triadState}
        anomalyFound={anomalyFound}
        bridgesCount={bridges.length}
        discoveredCount={discoveredSecrets.length}
        exploredCount={exploredEventIds.length}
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
