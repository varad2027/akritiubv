"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import {
  COSMIC_EASE,
  COSMIC_ENV_EVENT,
  COSMIC_ENVIRONMENT_PROFILES,
  COSMIC_PULSE_EVENT,
  DISCOVERY_STORAGE_KEY,
  GRAVITY_WELL_EVENT,
  type CosmicEnvironmentEventDetail,
  type CosmicEnvironmentState,
  type CosmicPulseEventDetail,
  type GravityWellEventDetail,
  type TransitionStyle,
} from "@/lib/motion";
import { CONFIRMED_EVENTS } from "@/data/events";

export type CosmicSecretId =
  | "constellation-triad"
  | "constellation-mastery"
  | "central-star-resonance"
  | "shooting-star-catch"
  | "horizon-apex-beacon"
  | "subspace-ping"
  | "rogue-pulsar-signal"
  | "gravity-resonance"
  | "hub-core-overdrive"
  | "hidden-trajectory-cipher"
  | "laser-constellation-echo"
  | "stellar-birth-chronometer"
  | "constellation-lens-harmonic"
  | "experiences-wavefront-sample"
  | "singularity-collapse-flare"
  | "binary-spectrum-resonance"
  | "void-eclipse-alignment"
  | "void-comet-intercept"
  | "harmonic-triad-lock"
  | "wormhole-shortcut-conduit"
  | "pad-astronaut-spotted"
  | "orbit-probe-ping"
  | "genesis-core-signal"
  | "architects-apex-lock"
  | "celestial-alignment"
  | "genesis-reveal";

export type DiscoveryTier = 1 | 2 | 3 | 4;

export interface DiscoveryCatalogEntry {
  id: CosmicSecretId;
  tier: DiscoveryTier;
  tierLabel: string;
  title: string;
  clue: string;
  unlockedDetail: string;
  accentColor: string;
}

export const DISCOVERY_CATALOG: readonly DiscoveryCatalogEntry[] = [
  {
    id: "constellation-triad",
    tier: 1,
    tierLabel: "Surface",
    title: "Hidden Triad Aligned",
    clue: "Inspect Periodic Bingo, Process Flow Puzzle, and Chem Imposter inside the Constellation.",
    unlockedDetail: "Triad harmonic resonance verified across three linked stars.",
    accentColor: "#E879F9",
  },
  {
    id: "horizon-apex-beacon",
    tier: 1,
    tierLabel: "Surface",
    title: "Horizon Apex Illuminated",
    clue: "Touch the glowing amber beacon on the Closing Horizon arc or site Footer.",
    unlockedDetail: "Horizon apex signal echoed cleanly back to Sector 01.",
    accentColor: "#F97316",
  },
  {
    id: "subspace-ping",
    tier: 1,
    tierLabel: "Surface",
    title: "Subspace Ping Transmitted",
    clue: "Transmit a diagnostic pulse from the COMMS_TERMINAL in the Contact sector.",
    unlockedDetail: "Subspace carrier wave verified through ICT MARJ terminal.",
    accentColor: "#38BDF8",
  },
  {
    id: "central-star-resonance",
    tier: 2,
    tierLabel: "Hidden",
    title: "Core Star Resonance",
    clue: "Select the central AKRITI 4.0 core at the heart of the Constellation Map.",
    unlockedDetail: "Central newborn star emitted an orbital shockwave.",
    accentColor: "#F97316",
  },
  {
    id: "shooting-star-catch",
    tier: 2,
    tierLabel: "Hidden",
    title: "Cosmic Anomaly Captured",
    clue: "Intercept a passing meteor directly across the live cosmic starfield.",
    unlockedDetail: "Kinetic meteor energy captured mid-flight.",
    accentColor: "#38BDF8",
  },
  {
    id: "rogue-pulsar-signal",
    tier: 2,
    tierLabel: "Hidden",
    title: "Wandering Pulsar Tracked",
    clue: "Locate and engage the subtle peripheral Pulsar Beacon floating along the universe edge.",
    unlockedDetail: "Deep-space pulsar locked onto your exploration signature.",
    accentColor: "#A855F7",
  },
  {
    id: "gravity-resonance",
    tier: 2,
    tierLabel: "Hidden",
    title: "Gravitational Singularity",
    clue: "Ignite the Hero newborn stellar core orb directly in Sector 01.",
    unlockedDetail: "Primary stellar core bent surrounding starlight pathways.",
    accentColor: "#F97316",
  },
  {
    id: "hub-core-overdrive",
    tier: 2,
    tierLabel: "Hidden",
    title: "Harmonic Core Overdrive",
    clue: "Pulse the central AKRITI Core Resonance halo inside the Explore Universe Hub.",
    unlockedDetail: "All five exploration filaments synchronized across the hub star map.",
    accentColor: "#F97316",
  },
  {
    id: "hidden-trajectory-cipher",
    tier: 2,
    tierLabel: "Hidden",
    title: "Nebula Trajectory Cipher",
    clue: "Inspect a Sector Coordinate pill or enter 'genesis' inside the Command Interface (Ctrl+K).",
    unlockedDetail: "Hidden orbital trajectory cipher verified across destination coordinates.",
    accentColor: "#22D3EE",
  },
  {
    id: "laser-constellation-echo",
    tier: 2,
    tierLabel: "Hidden",
    title: "Starfield Harmonic Echo",
    clue: "Click or tap the glowing telemetry constellation nodes along any destination crest.",
    unlockedDetail: "Deep-space starfield echoed your harmonic input ripple.",
    accentColor: "#E879F9",
  },
  {
    id: "stellar-birth-chronometer",
    tier: 1,
    tierLabel: "Surface",
    title: "Stellar Birth Epoch",
    clue: "Inspect the orbital Epoch beacon flanking the Hero newborn star core.",
    unlockedDetail: "ACT I Genesis Epoch beacon synchronized with Sector 01.",
    accentColor: "#F97316",
  },
  {
    id: "constellation-lens-harmonic",
    tier: 2,
    tierLabel: "Hidden",
    title: "Constellation Lens Aligned",
    clue: "Trace three distinct event stars inside Homepage Act II Discovery Radar.",
    unlockedDetail: "Eight-star festival radar aligned cleanly onto target frequencies.",
    accentColor: "#38BDF8",
  },
  {
    id: "experiences-wavefront-sample",
    tier: 2,
    tierLabel: "Hidden",
    title: "Harmonic Wavefront Sampled",
    clue: "Sample the experimental research standing wave inside Homepage Act III.",
    unlockedDetail: "Chamber harmonic wavefront telemetry captured smoothly.",
    accentColor: "#22D3EE",
  },
  {
    id: "celestial-alignment",
    tier: 3,
    tierLabel: "Connected",
    title: "Celestial Harmonic Aligned",
    clue: "Connect three signals: Central Constellation Core, Subspace Ping, and Wandering Pulsar.",
    unlockedDetail: "Three separate cosmic beacons synchronized into one harmonic grid.",
    accentColor: "#22D3EE",
  },
  {
    id: "constellation-mastery",
    tier: 3,
    tierLabel: "Connected",
    title: "Constellation Mastery",
    clue: "Explore all eight confirmed AKRITI 4.0 event portals.",
    unlockedDetail: "Every confirmed discovery star in NEBULA GENESIS mapped.",
    accentColor: "#A855F7",
  },
  {
    id: "singularity-collapse-flare",
    tier: 2,
    tierLabel: "Spatial Core",
    title: "Singularity Collapse Flare",
    clue: "Overcharge the Central Genesis Singularity across three Ignition stages.",
    unlockedDetail: "Gravitational corona ruptured briefly in a radial plasma flare.",
    accentColor: "#F97316",
  },
  {
    id: "binary-spectrum-resonance",
    tier: 2,
    tierLabel: "Quantum Weaver",
    title: "Binary Filament Bridge",
    clue: "Forge a Quantum Weaver energy conduit between two distinct nodes on the Orrery.",
    unlockedDetail: "Persistent twin-frequency filament anchored across the cosmic field.",
    accentColor: "#38BDF8",
  },
  {
    id: "void-eclipse-alignment",
    tier: 2,
    tierLabel: "Observatory Lens",
    title: "Void Eclipse Ley Lines",
    clue: "Engage Eclipse Mode to reveal the hidden sacred-geometry ley matrix.",
    unlockedDetail: "Dark-matter lattice trajectories illuminated across Sector 01.",
    accentColor: "#A855F7",
  },
  {
    id: "void-comet-intercept",
    tier: 3,
    tierLabel: "Deep-Field Anomaly",
    title: "Anomaly Φ-04 Intercepted",
    clue: "Locate and inspect the uncatalogued drifting signal near the outer orbit.",
    unlockedDetail: "Decrypted rogue beacon carrying the ICT MARJ Genesis coordinates.",
    accentColor: "#22D3EE",
  },
  {
    id: "harmonic-triad-lock",
    tier: 3,
    tierLabel: "Resonance Lock",
    title: "Orbital Triad Synchronized",
    clue: "Engage all three Harmonic Frequency Locks in the spatial synthesizer.",
    unlockedDetail: "Ignition, Flux, and Resonance rings locked into harmonic phase.",
    accentColor: "#E879F9",
  },
  {
    id: "wormhole-shortcut-conduit",
    tier: 2,
    tierLabel: "Spatial Conduit",
    title: "Direct Conduit Overdrive",
    clue: "Supercharge a sector or event portal directly from the Singularity field.",
    unlockedDetail: "High-energy wormhole lane primed for direct sector traversal.",
    accentColor: "#FB923C",
  },
  {
    id: "pad-astronaut-spotted",
    tier: 2,
    tierLabel: "Launchpad Signal",
    title: "EVA Specialist Located",
    clue: "Inspect the Launch Pad orbital catwalk for a tiny astronaut silhouette.",
    unlockedDetail: "Gantry EVA specialist acknowledged mission telemetry before liftoff.",
    accentColor: "#38BDF8",
  },
  {
    id: "orbit-probe-ping",
    tier: 2,
    tierLabel: "Deep-Space Flyby",
    title: "Reconnaissance Craft Pinged",
    clue: "Ping the passing reconnaissance spacecraft gliding across Sector 01 deep space.",
    unlockedDetail: "Deep-space telemetry transponder on passing AKRITI orbiter acknowledged contact.",
    accentColor: "#38BDF8",
  },
  {
    id: "genesis-core-signal",
    tier: 2,
    tierLabel: "Genesis Anomaly",
    title: "Deep-Space Beacon Decoded",
    clue: "Locate the hidden anomalous pulsar orbiting the Genesis Crest.",
    unlockedDetail: "Subspace origin pulse confirmed across ICT MARJ Sector 03.",
    accentColor: "#F97316",
  },
  {
    id: "architects-apex-lock",
    tier: 2,
    tierLabel: "Constellation Seal",
    title: "Architects Outer Lattice",
    clue: "Ignite the hidden outer horizon diamond marker on the Architects Constellation.",
    unlockedDetail: "Outer horizon vertices synchronized across the organizing command lattice.",
    accentColor: "#E879F9",
  },
  {
    id: "genesis-reveal",
    tier: 4,
    tierLabel: "Genesis Finale",
    title: "NEBULA GENESIS Awakened",
    clue: "Unite Constellation Mastery (8/8 events) with Celestial Harmonic Alignment.",
    unlockedDetail: "Complete cosmic convergence achieved — NEBULA GENESIS enters full resonance.",
    accentColor: "#E879F9",
  },
] as const;

export const SPECIAL_TRANSITION_EVENT = "akriti:special-transition";

export interface SpecialTransitionEventDetail {
  style: TransitionStyle;
  accentColor: string;
  secondaryColor?: string;
  durationMs?: number;
}

interface StoredUniverseState {
  exploredEventIds: string[];
  discoveredSecrets: CosmicSecretId[];
  visitedSectors: string[];
}

interface DiscoveryBanner {
  id: number;
  title: string;
  detail: string;
  accentColor: string;
  tierLabel?: string;
}

interface UniverseContextValue {
  exploredEventIds: readonly string[];
  discoveredSecrets: readonly CosmicSecretId[];
  visitedSectors: readonly string[];
  totalEventsCount: number;
  environmentState: CosmicEnvironmentState;
  environmentLabel: string;
  isIdle: boolean;
  performanceTier: "full" | "constrained";
  recordEventExplored: (eventId: string) => void;
  recordSectorVisited: (sectorId: string) => void;
  recordSecretDiscovery: (
    secretId: CosmicSecretId,
    title: string,
    detail: string,
    accentColor?: string,
    options?: { silent?: boolean },
  ) => void;
  emitCosmicPulse: (detail: CosmicPulseEventDetail) => void;
  setGravityWell: (well: GravityWellEventDetail | null) => void;
  triggerSpecialTransition: (detail: SpecialTransitionEventDetail) => void;
  reportInteraction: (disturbMs?: number) => void;
  prefetchEventSlug: (slug: string) => void;
}

const UniverseContext = createContext<UniverseContextValue>({
  exploredEventIds: [],
  discoveredSecrets: [],
  visitedSectors: [],
  totalEventsCount: CONFIRMED_EVENTS.length,
  environmentState: "awakening",
  environmentLabel: COSMIC_ENVIRONMENT_PROFILES.awakening.label,
  isIdle: false,
  performanceTier: "full",
  recordEventExplored: () => {},
  recordSectorVisited: () => {},
  recordSecretDiscovery: () => {},
  emitCosmicPulse: () => {},
  setGravityWell: () => {},
  triggerSpecialTransition: () => {},
  reportInteraction: () => {},
  prefetchEventSlug: () => {},
});

export function useUniverse(): UniverseContextValue {
  return useContext(UniverseContext);
}

const DEFAULT_STORED_STATE: StoredUniverseState = {
  exploredEventIds: [],
  discoveredSecrets: [],
  visitedSectors: [],
};

const TRIAD_IDS = ["periodic-bingo", "process-flow-puzzle", "chem-imposter"] as const;
const ALIGNMENT_REQUIRED_IDS: readonly CosmicSecretId[] = [
  "central-star-resonance",
  "subspace-ping",
  "rogue-pulsar-signal",
];
const MIN_AMBIENT_SURPRISE_COOLDOWN_MS = 16000;
const IDLE_THRESHOLD_MS = 20000;

/**
 * Global Experience Director & 4-Tier Session Discovery Coordinator.
 * - Derives living cosmic environmental states (`dormant` -> `genesis-event`)
 *   from exploration depth, real-time interactions, and idle/reduced-motion state.
 * - Arbitrates surprise pulses and coordinates transition overlays so multiple large
 *   effects never collide simultaneously.
 * - Persists lightweight session-only progress without hydration mismatch or PII.
 */
export function UniverseProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [state, setState] = useState<StoredUniverseState>(DEFAULT_STORED_STATE);
  const [banner, setBanner] = useState<DiscoveryBanner | null>(null);
  const [isIdle, setIsIdle] = useState(false);
  const [disturbedUntil, setDisturbedUntil] = useState(0);
  const [performanceTier, setPerformanceTier] = useState<"full" | "constrained">("full");

  const bannerTimerRef = useRef<number | null>(null);
  const disturbTimerRef = useRef<number | null>(null);
  const idleTimerRef = useRef<number | null>(null);
  const bannerSeqRef = useRef(0);
  const hydratedRef = useRef(false);
  const lastSurpriseAtRef = useRef(0);
  const announcedSecretsRef = useRef<Set<CosmicSecretId>>(new Set());
  const prefetchedSlugsRef = useRef<Set<string>>(new Set());

  const triggerSpecialTransition = useCallback(
    (detail: SpecialTransitionEventDetail) => {
      if (typeof window === "undefined") return;
      window.dispatchEvent(
        new CustomEvent<SpecialTransitionEventDetail>(SPECIAL_TRANSITION_EVENT, {
          detail,
        }),
      );
    },
    [],
  );

  const emitCosmicPulse = useCallback((detail: CosmicPulseEventDetail) => {
    if (typeof window === "undefined") return;
    lastSurpriseAtRef.current = performance.now();
    window.dispatchEvent(
      new CustomEvent<CosmicPulseEventDetail>(COSMIC_PULSE_EVENT, { detail }),
    );
  }, []);

  const setGravityWell = useCallback((well: GravityWellEventDetail | null) => {
    if (typeof window === "undefined") return;
    const detail: GravityWellEventDetail = well ?? {
      active: false,
      x: 0.5,
      y: 0.5,
      strength: 0,
      radius: 0,
    };
    window.dispatchEvent(
      new CustomEvent<GravityWellEventDetail>(GRAVITY_WELL_EVENT, { detail }),
    );
  }, []);

  const reportInteraction = useCallback((disturbMs = 0) => {
    setIsIdle((prev) => (prev ? false : prev));
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
    }
    idleTimerRef.current = window.setTimeout(() => {
      setIsIdle(true);
    }, IDLE_THRESHOLD_MS);

    if (disturbMs > 0) {
      const target = Date.now() + disturbMs;
      setDisturbedUntil(target);
      if (disturbTimerRef.current !== null) {
        window.clearTimeout(disturbTimerRef.current);
      }
      disturbTimerRef.current = window.setTimeout(() => {
        setDisturbedUntil(0);
      }, disturbMs + 20);
    }
  }, []);

  const prefetchEventSlug = useCallback(
    (slug: string) => {
      if (!slug || prefetchedSlugsRef.current.has(slug)) return;
      const matched = CONFIRMED_EVENTS.find((evt) => evt.slug === slug);
      if (!matched) return;
      prefetchedSlugsRef.current.add(slug);
      router.prefetch(`/events/${matched.slug}`);
    },
    [router],
  );

  // Hydrate persisted discoveries & inspect device performance tier
  useEffect(() => {
    const cores = typeof navigator !== "undefined" ? navigator.hardwareConcurrency ?? 8 : 8;
    const isNarrow = window.innerWidth < 768;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nextTier = cores <= 4 || isNarrow || reduced ? "constrained" : "full";

    let storedExplored: string[] = [];
    let storedSecrets: CosmicSecretId[] = [];
    let storedSectors: string[] = [];
    try {
      const raw = window.sessionStorage.getItem(DISCOVERY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredUniverseState>;
        storedExplored = Array.isArray(parsed.exploredEventIds)
          ? parsed.exploredEventIds.filter((id): id is string => typeof id === "string")
          : [];
        storedSecrets = Array.isArray(parsed.discoveredSecrets)
          ? parsed.discoveredSecrets.filter((id): id is CosmicSecretId => typeof id === "string")
          : [];
        storedSectors = Array.isArray(parsed.visitedSectors)
          ? parsed.visitedSectors.filter((id): id is string => typeof id === "string")
          : [];
        storedSecrets.forEach((s) => announcedSecretsRef.current.add(s));
      }
    } catch {
      // sessionStorage unavailable
    }

    const frame = window.requestAnimationFrame(() => {
      setPerformanceTier(nextTier);
      setState({
        exploredEventIds: storedExplored,
        discoveredSecrets: storedSecrets,
        visitedSectors: storedSectors,
      });
      hydratedRef.current = true;
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hydratedRef.current) return;
    try {
      window.sessionStorage.setItem(DISCOVERY_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Activity/idle monitor & controlled rare surprise director loop
  useEffect(() => {
    idleTimerRef.current = window.setTimeout(() => {
      setIsIdle(true);
    }, IDLE_THRESHOLD_MS);

    const onActivity = () => reportInteraction();
    window.addEventListener("pointerdown", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity, { passive: true });
    window.addEventListener("scroll", onActivity, { passive: true });

    const intervalId = window.setInterval(() => {
      if (document.hidden || isIdle) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const now = performance.now();
      if (now - lastSurpriseAtRef.current < MIN_AMBIENT_SURPRISE_COOLDOWN_MS) {
        return;
      }
      // Deterministic cadence varied by exploration state so surprises stay cohesive & rare
      const count = state.exploredEventIds.length + state.discoveredSecrets.length;
      const kind: CosmicPulseEventDetail["kind"] =
        count >= 5
          ? "constellation-shift"
          : count >= 2
            ? "meteor-shower"
            : "pulse";
      emitCosmicPulse({
        originX: count % 2 === 0 ? 0.68 : 0.32,
        originY: 0.34,
        accentColor: count >= 5 ? "#A855F7" : "#38BDF8",
        kind,
      });
    }, 18500);

    return () => {
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
      window.removeEventListener("scroll", onActivity);
      window.clearInterval(intervalId);
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
      if (disturbTimerRef.current !== null) window.clearTimeout(disturbTimerRef.current);
    };
  }, [emitCosmicPulse, isIdle, reportInteraction, state.discoveredSecrets.length, state.exploredEventIds.length]);

  const showBanner = useCallback(
    (title: string, detail: string, accentColor = "#38BDF8", tierLabel?: string) => {
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
      bannerSeqRef.current += 1;
      setBanner({
        id: bannerSeqRef.current,
        title,
        detail,
        accentColor,
        tierLabel,
      });
      bannerTimerRef.current = window.setTimeout(() => {
        setBanner(null);
      }, 4600);
    },
    [],
  );

  // Derive smooth unified Cosmic Environment State
  const environmentState: CosmicEnvironmentState = useMemo(() => {
    if (state.discoveredSecrets.includes("genesis-reveal")) {
      return "genesis-event";
    }
    if (disturbedUntil > 0) {
      return "gravitational-disturbance";
    }
    if (isIdle && state.exploredEventIds.length === 0 && state.discoveredSecrets.length === 0) {
      return "dormant";
    }
    if (
      state.exploredEventIds.length >= 3 ||
      state.discoveredSecrets.length >= 2 ||
      pathname.startsWith("/events/")
    ) {
      return "stellar-activity";
    }
    return isIdle ? "dormant" : "awakening";
  }, [
    disturbedUntil,
    isIdle,
    pathname,
    state.discoveredSecrets,
    state.exploredEventIds.length,
  ]);

  // Broadcast environment state transitions to backdrop & starfield canvas
  useEffect(() => {
    const accentColor =
      environmentState === "genesis-event"
        ? "#E879F9"
        : environmentState === "gravitational-disturbance"
          ? "#F97316"
          : environmentState === "stellar-activity"
            ? "#A855F7"
            : "#38BDF8";
    window.dispatchEvent(
      new CustomEvent<CosmicEnvironmentEventDetail>(COSMIC_ENV_EVENT, {
        detail: { state: environmentState, accentColor },
      }),
    );
  }, [environmentState]);

  const recordSectorVisited = useCallback((sectorId: string) => {
    if (!sectorId) return;
    setState((prev) => {
      if (prev.visitedSectors.includes(sectorId)) return prev;
      return {
        ...prev,
        visitedSectors: [...prev.visitedSectors, sectorId],
      };
    });
  }, []);

  // Reconcile Tier III Connected Clues & Tier IV Genesis Reveal automatically
  const reconcileProgressiveTiers = useCallback(
    (explored: string[], secrets: CosmicSecretId[]): CosmicSecretId[] => {
      const next = [...secrets];
      if (
        !next.includes("constellation-triad") &&
        TRIAD_IDS.every((tid) => explored.includes(tid))
      ) {
        next.push("constellation-triad");
      }
      if (
        !next.includes("constellation-mastery") &&
        explored.length >= CONFIRMED_EVENTS.length
      ) {
        next.push("constellation-mastery");
      }
      if (
        !next.includes("celestial-alignment") &&
        ALIGNMENT_REQUIRED_IDS.every((sid) => next.includes(sid))
      ) {
        next.push("celestial-alignment");
      }
      if (
        !next.includes("genesis-reveal") &&
        next.includes("constellation-mastery") &&
        next.includes("celestial-alignment")
      ) {
        next.push("genesis-reveal");
      }
      return next;
    },
    [],
  );

  const recordSecretDiscovery = useCallback(
    (
      secretId: CosmicSecretId,
      title: string,
      detail: string,
      accentColor = "#38BDF8",
      options?: { silent?: boolean },
    ) => {
      reportInteraction(2200);
      if (!announcedSecretsRef.current.has(secretId)) {
        announcedSecretsRef.current.add(secretId);
        if (!options?.silent) {
          const entry = DISCOVERY_CATALOG.find((e) => e.id === secretId);
          showBanner(
            title,
            detail,
            accentColor,
            entry ? `Tier ${entry.tier} · ${entry.tierLabel}` : undefined,
          );
        }
      }
      setState((prev) => {
        const base = prev.discoveredSecrets.includes(secretId)
          ? prev.discoveredSecrets
          : [...prev.discoveredSecrets, secretId];
        const nextSecrets = reconcileProgressiveTiers(prev.exploredEventIds, base);
        if (nextSecrets.length === prev.discoveredSecrets.length) {
          return prev;
        }
        return {
          ...prev,
          discoveredSecrets: nextSecrets,
        };
      });
    },
    [reconcileProgressiveTiers, reportInteraction, showBanner],
  );

  const recordEventExplored = useCallback(
    (eventId: string) => {
      reportInteraction(1400);
      setState((prev) => {
        const updated = prev.exploredEventIds.includes(eventId)
          ? prev.exploredEventIds
          : [...prev.exploredEventIds, eventId];
        const nextSecrets = reconcileProgressiveTiers(updated, prev.discoveredSecrets);

        if (
          updated.length === prev.exploredEventIds.length &&
          nextSecrets.length === prev.discoveredSecrets.length
        ) {
          return prev;
        }

        return {
          ...prev,
          exploredEventIds: updated,
          discoveredSecrets: nextSecrets,
        };
      });
    },
    [reconcileProgressiveTiers, reportInteraction],
  );

  // React to newly unlocked Tier III & Tier IV progression secrets with non-colliding choreography
  useEffect(() => {
    for (const secretId of state.discoveredSecrets) {
      if (announcedSecretsRef.current.has(secretId)) continue;
      announcedSecretsRef.current.add(secretId);

      const entry = DISCOVERY_CATALOG.find((e) => e.id === secretId);
      if (!entry) continue;

      if (secretId === "constellation-triad") {
        emitCosmicPulse({
          originX: 0.36,
          originY: 0.48,
          accentColor: entry.accentColor,
          kind: "pulse",
        });
      } else if (secretId === "constellation-mastery") {
        emitCosmicPulse({
          originX: 0.5,
          originY: 0.45,
          accentColor: entry.accentColor,
          kind: "meteor-shower",
        });
      } else if (secretId === "celestial-alignment") {
        emitCosmicPulse({
          originX: 0.5,
          originY: 0.44,
          accentColor: entry.accentColor,
          kind: "constellation-shift",
        });
        triggerSpecialTransition({
          style: "stellar-ignition",
          accentColor: entry.accentColor,
          secondaryColor: "#A855F7",
          durationMs: 680,
        });
      } else if (secretId === "genesis-reveal") {
        emitCosmicPulse({
          originX: 0.5,
          originY: 0.45,
          accentColor: entry.accentColor,
          kind: "supernova-pulse",
        });
        triggerSpecialTransition({
          style: "stellar-ignition",
          accentColor: "#E879F9",
          secondaryColor: "#F97316",
          durationMs: 820,
        });
      }

      showBanner(
        entry.title,
        entry.unlockedDetail,
        entry.accentColor,
        `Tier ${entry.tier} · ${entry.tierLabel}`,
      );
    }
  }, [state.discoveredSecrets, emitCosmicPulse, showBanner, triggerSpecialTransition]);

  useEffect(() => {
    const handleShootingStarCatch = () => {
      recordSecretDiscovery(
        "shooting-star-catch",
        "Cosmic Anomaly Captured",
        "You intercepted a passing meteor inside NEBULA GENESIS.",
        "#38BDF8",
      );
    };

    window.addEventListener("akriti:shooting-star-caught", handleShootingStarCatch);
    return () => {
      window.removeEventListener("akriti:shooting-star-caught", handleShootingStarCatch);
      if (bannerTimerRef.current !== null) {
        window.clearTimeout(bannerTimerRef.current);
      }
    };
  }, [recordSecretDiscovery]);

  const value = useMemo<UniverseContextValue>(
    () => ({
      exploredEventIds: state.exploredEventIds,
      discoveredSecrets: state.discoveredSecrets,
      visitedSectors: state.visitedSectors,
      totalEventsCount: CONFIRMED_EVENTS.length,
      environmentState,
      environmentLabel: COSMIC_ENVIRONMENT_PROFILES[environmentState].label,
      isIdle,
      performanceTier,
      recordEventExplored,
      recordSectorVisited,
      recordSecretDiscovery,
      emitCosmicPulse,
      setGravityWell,
      triggerSpecialTransition,
      reportInteraction,
      prefetchEventSlug,
    }),
    [
      state.exploredEventIds,
      state.discoveredSecrets,
      state.visitedSectors,
      environmentState,
      isIdle,
      performanceTier,
      recordEventExplored,
      recordSectorVisited,
      recordSecretDiscovery,
      emitCosmicPulse,
      setGravityWell,
      triggerSpecialTransition,
      reportInteraction,
      prefetchEventSlug,
    ],
  );

  return (
    <UniverseContext.Provider value={value}>
      {children}

      {/* Non-blocking Cosmic Discovery Acknowledgment */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-4 z-40 max-w-[calc(100vw-5.25rem)] sm:bottom-6 sm:left-6 sm:max-w-xs"
      >
        <AnimatePresence>
          {banner && (
            <motion.div
              key={banner.id}
              role="status"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.28, ease: COSMIC_EASE }}
              className="pointer-events-auto relative overflow-hidden rounded-xl border bg-[#070B18]/94 px-4 py-3 shadow-2xl backdrop-blur-md"
              style={{
                borderColor: `${banner.accentColor}66`,
                boxShadow: `0 16px 40px -12px ${banner.accentColor}44`,
              }}
            >
              <div className="flex items-start gap-2.5">
                <Sparkles
                  className="mt-0.5 h-4 w-4 shrink-0"
                  style={{ color: banner.accentColor }}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1 pr-2">
                  {banner.tierLabel && (
                    <p
                      className="font-mono text-[9px] uppercase tracking-[0.2em]"
                      style={{ color: banner.accentColor }}
                    >
                      {banner.tierLabel}
                    </p>
                  )}
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-primary)]">
                    {banner.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-[var(--text-secondary)]">
                    {banner.detail}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setBanner(null)}
                  aria-label="Dismiss discovery notification"
                  className="focus-ring-nebula -mr-2.5 -mt-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </UniverseContext.Provider>
  );
}
