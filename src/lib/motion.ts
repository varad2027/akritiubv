import type { Transition, Variants } from "framer-motion";

/**
 * Shared AKRITI 4.0 — NEBULA GENESIS Animation Design System.
 * Centralizes easing curves, viewport triggers, and reusable Framer Motion
 * patterns so motion stays cohesive, GPU-friendly, and free of duplication.
 */

export const INTRO_STORAGE_KEY = "akriti4_intro_seen_v1";
export const MISSION_LAUNCH_STORAGE_KEY = "akriti4_mission_launched_v1";
export const DISCOVERY_STORAGE_KEY = "akriti4_universe_discoveries_v1";
export const REPLAY_INTRO_EVENT = "akriti:replay-intro";
export const REPLAY_LAUNCH_EVENT = "akriti:replay-launch";
export const INTRO_COMPLETE_EVENT = "akriti:intro-complete";
export const COSMIC_WARP_EVENT = "akriti:cosmic-warp";
export const COSMIC_PULSE_EVENT = "akriti:cosmic-pulse";
export const COSMIC_ENV_EVENT = "akriti:cosmic-env";
export const GRAVITY_WELL_EVENT = "akriti:gravity-well";
export const LAUNCH_STREAK_EVENT = "akriti:launch-streak";

export interface LaunchStreakEventDetail {
  active: boolean;
  /** 0..1 intensity of gravitational gather, protostar spin, or fusion radiance */
  intensity: number;
  phase:
    | "idle"
    | "charging"
    | "gravity-collapse"
    | "protostar-jets"
    | "fusion-radiance"
    | "ignition-blast"
    | "liftoff"
    | "supernova-gateway"
    | "settled";
  originX?: number;
  originY?: number;
}

export type CosmicEnvironmentState =
  | "dormant"
  | "awakening"
  | "stellar-activity"
  | "gravitational-disturbance"
  | "genesis-event";

export interface CosmicEnvironmentProfile {
  label: string;
  luminosity: number;
  driftScalar: number;
  twinkleScalar: number;
  nebulaTintRgba: string;
  backdropOpacity: number;
}

export const COSMIC_ENVIRONMENT_PROFILES: Record<
  CosmicEnvironmentState,
  CosmicEnvironmentProfile
> = {
  dormant: {
    label: "Dormant Universe",
    luminosity: 0.88,
    driftScalar: 0.72,
    twinkleScalar: 0.85,
    nebulaTintRgba: "rgba(30, 58, 138, 0.14)",
    backdropOpacity: 0.24,
  },
  awakening: {
    label: "Awakening",
    luminosity: 1.0,
    driftScalar: 1.0,
    twinkleScalar: 1.0,
    nebulaTintRgba: "rgba(56, 189, 248, 0.16)",
    backdropOpacity: 0.34,
  },
  "stellar-activity": {
    label: "Stellar Activity",
    luminosity: 1.12,
    driftScalar: 1.18,
    twinkleScalar: 1.25,
    nebulaTintRgba: "rgba(168, 85, 247, 0.18)",
    backdropOpacity: 0.42,
  },
  "gravitational-disturbance": {
    label: "Gravitational Disturbance",
    luminosity: 1.2,
    driftScalar: 1.32,
    twinkleScalar: 1.4,
    nebulaTintRgba: "rgba(249, 115, 22, 0.18)",
    backdropOpacity: 0.48,
  },
  "genesis-event": {
    label: "Genesis Event",
    luminosity: 1.28,
    driftScalar: 1.24,
    twinkleScalar: 1.35,
    nebulaTintRgba: "rgba(232, 121, 249, 0.22)",
    backdropOpacity: 0.56,
  },
};

export interface CosmicEnvironmentEventDetail {
  state: CosmicEnvironmentState;
  accentColor?: string;
}

export interface GravityWellEventDetail {
  active: boolean;
  /** Normalized viewport X in [0, 1] */
  x: number;
  /** Normalized viewport Y in [0, 1] */
  y: number;
  /** Gravitational pull strength in [0.1, 1.5] */
  strength: number;
  /** Radius in CSS pixels */
  radius: number;
  accentColor?: string;
}

export interface CosmicPulseEventDetail {
  originX: number;
  originY: number;
  accentColor?: string;
  kind?:
    | "pulse"
    | "flare"
    | "meteor-shower"
    | "burst"
    | "supernova-pulse"
    | "constellation-shift";
}

/** Synchronized timeline milestones (ms) for the Supernova Ignition Intro */
export const SUPERNOVA_TIMING = {
  phaseVoidEndMs: 1200,
  phaseIgnitionEndMs: 2500,
  phaseBlastEndMs: 3500,
  phaseNebulaEndMs: 5000,
  fadeOutStartMs: 6050,
  totalDurationMs: 6850,
  reducedDurationMs: 420,
} as const;

export type RouteTransitionMode =
  | "idle"
  | "to-events"
  | "to-experiences"
  | "to-universe"
  | "to-contact"
  | "to-event"
  | "to-home"
  | "between-events"
  | "to-section";

/** Curated visual transition choreography selected by origin, destination & narrative context */
export type TransitionStyle =
  | "constellation-ignite"
  | "research-portal"
  | "orbital-convergence"
  | "beacon-pulse"
  | "portal-activation"
  | "wormhole-traversal"
  | "spatial-folding"
  | "gravitational-collapse"
  | "dimensional-displacement"
  | "cosmic-ripple"
  | "stellar-ignition";

export type RouteTransitionPhase = "idle" | "outgoing" | "entering";

export interface CosmicWarpEventDetail {
  mode: Exclude<RouteTransitionMode, "idle">;
  style?: TransitionStyle;
  phase: Exclude<RouteTransitionPhase, "idle">;
  durationMs: number;
  accentColor: string;
  secondaryColor?: string;
  originX?: number;
  originY?: number;
  directionSign?: -1 | 1;
}

export const COSMIC_EASE = [0.22, 1, 0.36, 1] as const;

export const COSMIC_VIEWPORT = {
  once: true,
  amount: 0.18,
} as const;

export const COSMIC_TRANSITION: Transition = {
  duration: 0.55,
  ease: COSMIC_EASE,
};

/** 1. Fade and reveal */
export const fadeRevealVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: COSMIC_TRANSITION,
  },
};

/** 2. Staggered text & group entrance */
export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.085,
      delayChildren: 0.06,
    },
  },
};

export const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: COSMIC_EASE,
    },
  },
};

/** 3. Image reveal */
export const imageRevealVariants: Variants = {
  hidden: { opacity: 0, scale: 1.05 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.9,
      ease: COSMIC_EASE,
    },
  },
};

/** 4. Gentle parallax presets */
export const PARALLAX_RANGES = {
  backgroundY: ["0%", "12%"] as [string, string],
  backgroundScale: [1, 1.06] as [number, number],
  foregroundY: ["0%", "8%"] as [string, string],
  foregroundOpacity: [1, 0.22] as [number, number],
};

/** 5. Ambient floating */
export const ambientFloatAnimate = {
  y: [0, -6, 0],
};

export const ambientFloatTransition: Transition = {
  duration: 5.5,
  repeat: Infinity,
  ease: "easeInOut",
};

/** 6. Star twinkling */
export const starTwinkleVariants: Variants = {
  dim: { opacity: 0.35, scale: 0.92 },
  bright: {
    opacity: [0.45, 1, 0.55],
    scale: [0.95, 1.08, 0.98],
    transition: {
      duration: 3.6,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

/** 7. Glow and pulse (GPU opacity + transform only) */
export const stellarPulseAnimate = {
  opacity: [0.55, 0.92, 0.55],
  scale: [1, 1.07, 1],
};

export const stellarPulseTransition: Transition = {
  duration: 6.5,
  repeat: Infinity,
  ease: "easeInOut",
};

/** 8. SVG line drawing (used in hero reticle & Phase 2 constellation paths) */
export const svgLineDrawVariants: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 1.15, ease: COSMIC_EASE },
      opacity: { duration: 0.4, ease: "easeOut" },
    },
  },
};

/** 9. Interactive hover & press micro-feedback */
export const interactiveCardHover = {
  y: -3,
  transition: { duration: 0.22, ease: COSMIC_EASE },
};

export const interactiveButtonHover = {
  scale: 1.015,
  transition: { duration: 0.18, ease: COSMIC_EASE },
};

export const interactiveButtonTap = {
  scale: 0.985,
  transition: { duration: 0.12, ease: COSMIC_EASE },
};

/** 10. Section transitions */
export const sectionTransitionVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.62,
      ease: COSMIC_EASE,
    },
  },
};

/** 11. Page route entrance & outgoing choreography presets (SSR-safe & App Router resilient) */
export const ROUTE_OUTGOING_DELAYS_MS: Record<
  Exclude<RouteTransitionMode, "idle">,
  number
> = {
  "to-events": 210,
  "to-experiences": 210,
  "to-universe": 220,
  "to-contact": 200,
  "to-event": 280,
  "to-home": 210,
  "between-events": 250,
  "to-section": 0,
};

export const ROUTE_WARP_DURATIONS: Record<
  Exclude<RouteTransitionMode, "idle">,
  number
> = {
  "to-events": 520,
  "to-experiences": 520,
  "to-universe": 540,
  "to-contact": 480,
  "to-event": 640,
  "to-home": 520,
  "between-events": 560,
  "to-section": 480,
};

export const OUTGOING_STAGE_TARGETS = {
  "to-events": {
    animate: { opacity: 0.16, scale: 0.94 },
    transition: { duration: 0.21, ease: COSMIC_EASE },
  },
  "to-experiences": {
    animate: { opacity: 0.16, scale: 0.93 },
    transition: { duration: 0.21, ease: COSMIC_EASE },
  },
  "to-universe": {
    animate: { opacity: 0.14, scale: 0.91 },
    transition: { duration: 0.22, ease: COSMIC_EASE },
  },
  "to-contact": {
    animate: { opacity: 0.18, scale: 0.95 },
    transition: { duration: 0.2, ease: COSMIC_EASE },
  },
  "to-event": {
    animate: { opacity: 0.14, scale: 0.88 },
    transition: { duration: 0.28, ease: COSMIC_EASE },
  },
  "to-home": {
    animate: { opacity: 0.14, scale: 0.89 },
    transition: { duration: 0.21, ease: COSMIC_EASE },
  },
  "between-events": {
    animate: { opacity: 0.12, scale: 0.91 },
    transition: { duration: 0.25, ease: COSMIC_EASE },
  },
  "to-section": {
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.15, ease: COSMIC_EASE },
  },
} as const;

export const PAGE_TRANSITION_PRESETS = {
  idle: {
    initial: false as const,
    animate: { opacity: 1, scale: 1, x: 0, y: 0 },
    transition: { duration: 0.24, ease: COSMIC_EASE },
  },
  "to-events": {
    initial: { opacity: 0, scale: 1.03, y: 12 },
    animate: { opacity: 1, scale: 1, y: 0 },
    transition: { duration: 0.44, ease: COSMIC_EASE },
  },
  "to-experiences": {
    initial: { opacity: 0, scale: 0.96, y: 14 },
    animate: { opacity: 1, scale: 1, y: 0 },
    transition: { duration: 0.44, ease: COSMIC_EASE },
  },
  "to-universe": {
    initial: { opacity: 0, scale: 0.94, y: 10 },
    animate: { opacity: 1, scale: 1, y: 0 },
    transition: { duration: 0.46, ease: COSMIC_EASE },
  },
  "to-contact": {
    initial: { opacity: 0, scale: 0.98, y: 12 },
    animate: { opacity: 1, scale: 1, y: 0 },
    transition: { duration: 0.42, ease: COSMIC_EASE },
  },
  "to-event": {
    initial: { opacity: 0, scale: 1.075, y: 18 },
    animate: { opacity: 1, scale: 1, y: 0 },
    transition: { duration: 0.52, ease: COSMIC_EASE },
  },
  "to-home": {
    initial: { opacity: 0, scale: 0.94, y: -10 },
    animate: { opacity: 1, scale: 1, y: 0 },
    transition: { duration: 0.44, ease: COSMIC_EASE },
  },
  "between-events": {
    initial: { opacity: 0, scale: 0.93 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 0.44, ease: COSMIC_EASE },
  },
  "to-section": {
    initial: { opacity: 0.45, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.42, ease: COSMIC_EASE },
  },
  reduced: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 0.15, ease: "easeOut" as const },
  },
} as const;

/** 13. Continuous section-dependent ambient cosmos palette (Level 1 + Level 2 continuity) */
export const SECTION_AMBIENT_PALETTE: Record<
  string,
  { accentRgb: string; nebulaRgba: string }
> = {
  hero: { accentRgb: "249, 115, 22", nebulaRgba: "rgba(124, 58, 237, 0.20)" },
  "home-events": { accentRgb: "56, 189, 248", nebulaRgba: "rgba(56, 189, 248, 0.19)" },
  "home-experiences": { accentRgb: "34, 211, 238", nebulaRgba: "rgba(124, 58, 237, 0.18)" },
  "home-about": { accentRgb: "249, 115, 22", nebulaRgba: "rgba(249, 115, 22, 0.15)" },
  "home-sponsors": { accentRgb: "96, 165, 250", nebulaRgba: "rgba(56, 189, 248, 0.16)" },
  "home-team": { accentRgb: "168, 85, 247", nebulaRgba: "rgba(168, 85, 247, 0.19)" },
  constellation: { accentRgb: "56, 189, 248", nebulaRgba: "rgba(56, 189, 248, 0.20)" },
  events: { accentRgb: "168, 85, 247", nebulaRgba: "rgba(168, 85, 247, 0.22)" },
  schedule: { accentRgb: "56, 189, 248", nebulaRgba: "rgba(37, 99, 235, 0.20)" },
  workshops: { accentRgb: "34, 211, 238", nebulaRgba: "rgba(34, 211, 238, 0.18)" },
  sponsors: { accentRgb: "96, 165, 250", nebulaRgba: "rgba(96, 165, 250, 0.18)" },
  gallery: { accentRgb: "232, 121, 249", nebulaRgba: "rgba(232, 121, 249, 0.20)" },
  team: { accentRgb: "168, 85, 247", nebulaRgba: "rgba(124, 58, 237, 0.20)" },
  about: { accentRgb: "249, 115, 22", nebulaRgba: "rgba(249, 115, 22, 0.16)" },
  contact: { accentRgb: "56, 189, 248", nebulaRgba: "rgba(56, 189, 248, 0.18)" },
  horizon: { accentRgb: "249, 115, 22", nebulaRgba: "rgba(168, 85, 247, 0.22)" },
};

/** 12. Shared Navigation, Portal & Telemetry Presets */
export const NAVBAR_INDICATOR_SPRING: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 34,
};

export const PORTAL_OVERLAY_VARIANTS: Variants = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.2, ease: COSMIC_EASE },
  },
  exit: {
    opacity: 0,
    scale: 1.06,
    transition: { duration: 0.24, ease: COSMIC_EASE },
  },
};

export const TIMELINE_CONNECTOR_TRANSITION: Transition = {
  duration: 0.45,
  ease: COSMIC_EASE,
};

export const CONSTELLATION_SELECTED_RING_ANIMATE = {
  opacity: [0.35, 0.85, 0.35],
  scale: [1, 1.18, 1],
};

export const CONSTELLATION_SELECTED_RING_TRANSITION: Transition = {
  duration: 2.8,
  repeat: Infinity,
  ease: "easeInOut",
};

/**
 * 14. Structured Motion Profiles across Ambient, Section, Interaction,
 * Cinematic, and Surprise layers so every surface shares unified behavior.
 */
export const MOTION_PROFILES = {
  ambient: {
    duration: 6.5,
    ease: "easeInOut" as const,
    gpuOnly: true,
  },
  section: {
    duration: 0.62,
    ease: COSMIC_EASE,
    viewport: COSMIC_VIEWPORT,
  },
  interaction: {
    duration: 0.22,
    ease: COSMIC_EASE,
  },
  cinematic: {
    duration: 0.66,
    ease: COSMIC_EASE,
  },
  surprise: {
    duration: 0.85,
    ease: COSMIC_EASE,
    maxConcurrentWaves: 3,
  },
} as const;
