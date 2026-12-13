import type { StellarStagePhase } from "@/components/home-editorial/StellarFormationVisual";

export interface StarBirthStageSpec {
  index: number;
  id:
    | "cloud"
    | "collapse"
    | "protostar"
    | "accretion-jets"
    | "fusion"
    | "new-star";
  code: string;
  title: string;
  shortLabel: string;
  subtitle: string;
  description: string;
  insight: string;
  accentColor: string;
  secondaryColor: string;
  /** Mapped lightweight 2D fallback visual phase */
  fallbackPhase: StellarStagePhase;
  fallbackCharge: number;
  /** Target 3D camera distance and orbit elevation (radians) */
  camera: {
    distance: number;
    elevation: number;
    azimuth: number;
  };
}

export const STAR_BIRTH_STAGES: readonly StarBirthStageSpec[] = [
  {
    index: 0,
    id: "cloud",
    code: "01",
    title: "The Molecular Cloud",
    shortLabel: "Cloud",
    subtitle: "Cold Interstellar Nursery",
    description:
      "Inside light-year-wide regions of freezing molecular hydrogen and microscopic silicate dust, faint starlight threads through stratified clouds of violet, indigo, and blue.",
    insight:
      "Cold molecular clouds sit near 10–20 Kelvin — cold enough for gravity to overcome outward thermal pressure.",
    accentColor: "#38BDF8",
    secondaryColor: "#7C3AED",
    fallbackPhase: "nursery",
    fallbackCharge: 0.25,
    camera: { distance: 9.4, elevation: 0.08, azimuth: -0.18 },
  },
  {
    index: 1,
    id: "collapse",
    code: "02",
    title: "Gravitational Collapse",
    shortLabel: "Collapse",
    subtitle: "Inward Contraction Under Gravity",
    description:
      "Dense knots inside the cloud exceed the Jeans stability limit and begin pulling surrounding matter inward. Spiraling streams accelerate toward a heating opaque core.",
    insight:
      "Conservation of angular momentum turns slight random cloud rotation into faster inward orbital spin as the radius shrinks.",
    accentColor: "#A855F7",
    secondaryColor: "#E879F9",
    fallbackPhase: "collapse",
    fallbackCharge: 0.78,
    camera: { distance: 8.1, elevation: 0.16, azimuth: -0.06 },
  },
  {
    index: 2,
    id: "protostar",
    code: "03",
    title: "The Protostar",
    shortLabel: "Protostar",
    subtitle: "Accreting Stellar Embryo",
    description:
      "At the heart of the collapsing envelope, a swollen warm protostar forms. It radiates amber infrared and orange glow solely from gravitational compression, still drawing mass from space.",
    insight:
      "A protostar has not yet started steady core hydrogen fusion — its outer radius is still several times wider than a main-sequence star.",
    accentColor: "#FB923C",
    secondaryColor: "#A855F7",
    fallbackPhase: "protostar",
    fallbackCharge: 0.45,
    camera: { distance: 6.9, elevation: 0.12, azimuth: 0.08 },
  },
  {
    index: 3,
    id: "accretion-jets",
    code: "04",
    title: "Accretion Disk & Stellar Jets",
    shortLabel: "Disk & Jets",
    subtitle: "Equatorial Feed & Bipolar Outflows",
    description:
      "Infalling gas flattens into a rotating dusty circumstellar disk around the equator, while twisted magnetic fields focus twin luminous bipolar jets along the rotational poles.",
    insight:
      "Bipolar outflows carry away excess angular momentum, allowing matter in the disk to keep spiraling safely onto the growing star.",
    accentColor: "#38BDF8",
    secondaryColor: "#F97316",
    fallbackPhase: "protostar",
    fallbackCharge: 1.0,
    camera: { distance: 7.7, elevation: 0.34, azimuth: 0.24 },
  },
  {
    index: 4,
    id: "fusion",
    code: "05",
    title: "Sustained Hydrogen Fusion",
    shortLabel: "Fusion",
    subtitle: "Thermonuclear Equilibrium Ignition",
    description:
      "As core density surges past fusion thresholds near 10 million Kelvin, protons fuse steadily into helium. Outward radiation pressure stabilizes the core and bathes surrounding space in white-gold light.",
    insight:
      "Ordinary stars do not explode at birth — sustained hydrogen fusion calmly halts gravitational collapse and sweeps away residual gas.",
    accentColor: "#FDE68A",
    secondaryColor: "#F97316",
    fallbackPhase: "fusion",
    fallbackCharge: 0.95,
    camera: { distance: 6.5, elevation: 0.1, azimuth: 0.05 },
  },
  {
    index: 5,
    id: "new-star",
    code: "06",
    title: "A New Star",
    shortLabel: "New Star",
    subtitle: "Main-Sequence Ignition — AKRITI 4.0",
    description:
      "Settled into hydrostatic equilibrium, the newborn main-sequence star churns with convective granulation, glowing limb darkening, layered corona, and arching magnetic prominences.",
    insight:
      "Visible solar granulation cells span roughly 1,000 kilometers each as hot plasma rises from the interior and cools back down.",
    accentColor: "#FDE047",
    secondaryColor: "#A855F7",
    fallbackPhase: "star",
    fallbackCharge: 1.0,
    camera: { distance: 5.55, elevation: 0.06, azimuth: -0.04 },
  },
] as const;
