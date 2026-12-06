import type {
  CentralStarNode,
  ConstellationConnection,
  FestivalEvent,
} from "@/types/event";

export const CENTRAL_STAR: CentralStarNode = {
  id: "akriti-core",
  name: "AKRITI 4.0",
  theme: "NEBULA GENESIS",
  subtitle: "ICT MARJ",
  desktop: { x: 495, y: 332 },
  mobile: { x: 200, y: 92 },
};

/**
 * Single centralized data source for the eight confirmed AKRITI 4.0 events.
 * Official descriptions, categories, dates, times, venues, rules, and
 * registration URLs remain null until confirmed by ICT MARJ organizers.
 */
export const CONFIRMED_EVENTS: readonly FestivalEvent[] = [
  {
    id: "periodic-bingo",
    slug: "periodic-bingo",
    code: "EVT-01",
    name: "Periodic Bingo",
    description: null,
    category: null,
    date: null,
    time: null,
    venue: null,
    rules: null,
    registrationStatus: "unavailable",
    registrationUrl: null,
    constellationPosition: {
      desktop: { x: 185, y: 148, labelPlacement: "top" },
      mobile: { x: 96, y: 188, labelPlacement: "right" },
      accentColor: "#38BDF8",
      magnitude: "primary",
    },
    visualIdentity: {
      motif: "lattice",
      secondaryColor: "#7C3AED",
    },
  },
  {
    id: "treasure-hunt",
    slug: "treasure-hunt",
    code: "EVT-02",
    name: "Treasure Hunt",
    description: null,
    category: null,
    date: null,
    time: null,
    venue: null,
    rules: null,
    registrationStatus: "unavailable",
    registrationUrl: null,
    constellationPosition: {
      desktop: { x: 378, y: 112, labelPlacement: "top" },
      mobile: { x: 304, y: 248, labelPlacement: "left" },
      accentColor: "#F97316",
      magnitude: "primary",
    },
    visualIdentity: {
      motif: "compass",
      secondaryColor: "#A855F7",
    },
  },
  {
    id: "chemical-pictionary",
    slug: "chemical-pictionary",
    code: "EVT-03",
    name: "Chemical Pictionary",
    description: null,
    category: null,
    date: null,
    time: null,
    venue: null,
    rules: null,
    registrationStatus: "unavailable",
    registrationUrl: null,
    constellationPosition: {
      desktop: { x: 695, y: 145, labelPlacement: "top" },
      mobile: { x: 96, y: 312, labelPlacement: "right" },
      accentColor: "#A855F7",
      magnitude: "secondary",
    },
    visualIdentity: {
      motif: "hex",
      secondaryColor: "#38BDF8",
    },
  },
  {
    id: "process-flow-puzzle",
    slug: "process-flow-puzzle",
    code: "EVT-04",
    name: "Process Flow Puzzle",
    description: null,
    category: null,
    date: null,
    time: null,
    venue: null,
    rules: null,
    registrationStatus: "unavailable",
    registrationUrl: null,
    constellationPosition: {
      desktop: { x: 842, y: 278, labelPlacement: "bottom" },
      mobile: { x: 304, y: 376, labelPlacement: "left" },
      accentColor: "#22D3EE",
      magnitude: "primary",
    },
    visualIdentity: {
      motif: "flow",
      secondaryColor: "#7C3AED",
    },
  },
  {
    id: "bytz-bonza",
    slug: "bytz-bonza",
    code: "EVT-05",
    name: "Bytz Bonza",
    description: null,
    category: null,
    date: null,
    time: null,
    venue: null,
    rules: null,
    registrationStatus: "unavailable",
    registrationUrl: null,
    constellationPosition: {
      desktop: { x: 752, y: 468, labelPlacement: "bottom" },
      mobile: { x: 96, y: 440, labelPlacement: "right" },
      accentColor: "#E879F9",
      magnitude: "primary",
    },
    visualIdentity: {
      motif: "pulse",
      secondaryColor: "#38BDF8",
    },
  },
  {
    id: "snakes-and-ladders",
    slug: "snakes-and-ladders",
    code: "EVT-06",
    name: "Snakes & Ladders",
    description: null,
    category: null,
    date: null,
    time: null,
    venue: null,
    rules: null,
    registrationStatus: "unavailable",
    registrationUrl: null,
    constellationPosition: {
      desktop: { x: 540, y: 558, labelPlacement: "bottom" },
      mobile: { x: 304, y: 504, labelPlacement: "left" },
      accentColor: "#60A5FA",
      magnitude: "secondary",
    },
    visualIdentity: {
      motif: "helix",
      secondaryColor: "#E879F9",
    },
  },
  {
    id: "chem-imposter",
    slug: "chem-imposter",
    code: "EVT-07",
    name: "Chem Imposter",
    description: null,
    category: null,
    date: null,
    time: null,
    venue: null,
    rules: null,
    registrationStatus: "unavailable",
    registrationUrl: null,
    constellationPosition: {
      desktop: { x: 315, y: 485, labelPlacement: "bottom" },
      mobile: { x: 96, y: 568, labelPlacement: "right" },
      accentColor: "#C084FC",
      magnitude: "primary",
    },
    visualIdentity: {
      motif: "prism",
      secondaryColor: "#F97316",
    },
  },
  {
    id: "tug-of-war",
    slug: "tug-of-war",
    code: "EVT-08",
    name: "Tug of War",
    description: null,
    category: null,
    date: null,
    time: null,
    venue: null,
    rules: null,
    registrationStatus: "unavailable",
    registrationUrl: null,
    constellationPosition: {
      desktop: { x: 148, y: 355, labelPlacement: "bottom" },
      mobile: { x: 304, y: 632, labelPlacement: "left" },
      accentColor: "#FB923C",
      magnitude: "secondary",
    },
    visualIdentity: {
      motif: "equilibrium",
      secondaryColor: "#38BDF8",
    },
  },
] as const;

export function getEventBySlug(slug: string): FestivalEvent | undefined {
  return CONFIRMED_EVENTS.find((event) => event.slug === slug);
}

export function getEventById(id: string): FestivalEvent | undefined {
  return CONFIRMED_EVENTS.find((event) => event.id === id);
}

export function getRelatedEvents(currentSlug: string, count = 3): readonly FestivalEvent[] {
  const index = CONFIRMED_EVENTS.findIndex((event) => event.slug === currentSlug);
  if (index === -1) return CONFIRMED_EVENTS.slice(0, count);

  const related: FestivalEvent[] = [];
  for (let i = 1; i <= CONFIRMED_EVENTS.length - 1 && related.length < count; i++) {
    related.push(CONFIRMED_EVENTS[(index + i) % CONFIRMED_EVENTS.length]);
  }
  return related;
}

/**
 * Astronomical connections linking the central AKRITI 4.0 core to all 8 event stars,
 * paired with organic celestial arms and cross-bridges.
 */
export const CONSTELLATION_CONNECTIONS: readonly ConstellationConnection[] = [
  { id: "core-periodic-bingo", from: "akriti-core", to: "periodic-bingo", kind: "core-filament" },
  { id: "core-treasure-hunt", from: "akriti-core", to: "treasure-hunt", kind: "core-filament" },
  { id: "core-chemical-pictionary", from: "akriti-core", to: "chemical-pictionary", kind: "core-filament" },
  { id: "core-process-flow-puzzle", from: "akriti-core", to: "process-flow-puzzle", kind: "core-filament" },
  { id: "core-bytz-bonza", from: "akriti-core", to: "bytz-bonza", kind: "core-filament" },
  { id: "core-snakes-and-ladders", from: "akriti-core", to: "snakes-and-ladders", kind: "core-filament" },
  { id: "core-chem-imposter", from: "akriti-core", to: "chem-imposter", kind: "core-filament" },
  { id: "core-tug-of-war", from: "akriti-core", to: "tug-of-war", kind: "core-filament" },

  { id: "bridge-1-2", from: "periodic-bingo", to: "treasure-hunt", kind: "constellation-bridge" },
  { id: "bridge-2-3", from: "treasure-hunt", to: "chemical-pictionary", kind: "constellation-bridge" },
  { id: "bridge-3-4", from: "chemical-pictionary", to: "process-flow-puzzle", kind: "constellation-bridge" },
  { id: "bridge-4-5", from: "process-flow-puzzle", to: "bytz-bonza", kind: "constellation-bridge" },
  { id: "bridge-5-6", from: "bytz-bonza", to: "snakes-and-ladders", kind: "constellation-bridge" },
  { id: "bridge-6-7", from: "snakes-and-ladders", to: "chem-imposter", kind: "constellation-bridge" },
  { id: "bridge-7-8", from: "chem-imposter", to: "tug-of-war", kind: "constellation-bridge" },
  { id: "bridge-8-1", from: "tug-of-war", to: "periodic-bingo", kind: "constellation-bridge" },
  { id: "bridge-2-8", from: "treasure-hunt", to: "tug-of-war", kind: "constellation-bridge" },
  { id: "bridge-3-5", from: "chemical-pictionary", to: "bytz-bonza", kind: "constellation-bridge" },
] as const;
