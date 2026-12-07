import type { EventMotifId } from "@/types/event";
import { CONFIRMED_EVENTS } from "@/data/events";
import { CONTACT_CONFIG } from "@/data/contact";
import { GALLERY_CONFIG } from "@/data/gallery";
import { SPONSORS_CONFIG } from "@/data/sponsors";
import { TEAM_CONFIG } from "@/data/team";
import { WORKSHOPS_CONFIG } from "@/data/workshops";
import { SITE_INFO } from "@/lib/navigation";

export type SectorNodeId =
  | "events"
  | "experiences"
  | "about"
  | "sponsors"
  | "team"
  | "contact";

export interface SpatialSectorNode {
  kind: "sector";
  id: SectorNodeId;
  key: `sector-${SectorNodeId}`;
  code: string;
  label: string;
  cosmicName: string;
  href: string;
  ctaLabel: string;
  statusTag: string;
  headline: string;
  description: string;
  meta: readonly string[];
  accentColor: string;
  secondaryColor: string;
  /** Normalized percentage position (0–100) inside the Desktop Orrery Canvas */
  xPct: number;
  yPct: number;
}

export interface SpatialEventNode {
  kind: "event";
  id: string;
  key: `event-${string}`;
  code: string;
  slug: string;
  name: string;
  motif: EventMotifId;
  href: string;
  accentColor: string;
  secondaryColor: string;
  xPct: number;
  yPct: number;
}

export type InspectedSpatialTarget =
  | { kind: "singularity" }
  | { kind: "anomaly" }
  | SpatialSectorNode
  | SpatialEventNode;

export const SINGULARITY_POS = { xPct: 50, yPct: 48 } as const;
export const ANOMALY_POS = { xPct: 61, yPct: 83 } as const;

export const SPATIAL_SECTORS: readonly SpatialSectorNode[] = [
  {
    kind: "sector",
    id: "events",
    key: "sector-events",
    code: "SECTOR 02",
    label: "Events",
    cosmicName: "Constellation Cluster",
    href: "/events",
    ctaLabel: "Enter Events Universe",
    statusTag: "8 CONFIRMED EVENTS",
    headline: "Confirmed Competition Constellation",
    description:
      "Navigate all eight confirmed technical challenges across interactive constellation nodes, event previews, and dedicated portals.",
    meta: [
      "Confirmed Events: 8 Portals Active",
      `Schedule Status: ${SITE_INFO.datesLabel}`,
      "Detailed Rules & Timings: Pending Confirmation",
    ],
    accentColor: "#38BDF8",
    secondaryColor: "#7C3AED",
    xPct: 73,
    yPct: 20,
  },
  {
    kind: "sector",
    id: "experiences",
    key: "sector-experiences",
    code: "SECTOR 03",
    label: "Experiences",
    cosmicName: "Research & Visual Archive",
    href: "/experiences",
    ctaLabel: "Explore Experiences",
    statusTag: "CHAMBER & ARCHIVE",
    headline: WORKSHOPS_CONFIG.pendingTitle,
    description: `${WORKSHOPS_CONFIG.pendingMessage} ${GALLERY_CONFIG.pendingMessage}`,
    meta: [
      WORKSHOPS_CONFIG.pendingTitle,
      GALLERY_CONFIG.pendingTitle,
      `Institution: ${SITE_INFO.institution}`,
    ],
    accentColor: "#22D3EE",
    secondaryColor: "#E879F9",
    xPct: 88,
    yPct: 30,
  },
  {
    kind: "sector",
    id: "about",
    key: "sector-about",
    code: "ORIGIN 01",
    label: "About AKRITI",
    cosmicName: "The Genesis Chronicle",
    href: "/universe#about",
    ctaLabel: "Read Genesis Story",
    statusTag: SITE_INFO.theme,
    headline: `${SITE_INFO.name} — ${SITE_INFO.tagline}`,
    description: SITE_INFO.subtitle,
    meta: [
      `Theme: ${SITE_INFO.theme}`,
      `Host Campus: ${SITE_INFO.institution}`,
      `Dates: ${SITE_INFO.datesLabel}`,
    ],
    accentColor: "#F97316",
    secondaryColor: "#A855F7",
    xPct: 72,
    yPct: 44,
  },
  {
    kind: "sector",
    id: "sponsors",
    key: "sector-sponsors",
    code: "ORBITAL 04",
    label: "Sponsors",
    cosmicName: "Orbital Alliance System",
    href: "/universe#sponsors",
    ctaLabel: "View Alliances",
    statusTag: "AWAITING CONFIRMATION",
    headline: SPONSORS_CONFIG.pendingTitle,
    description: SPONSORS_CONFIG.pendingMessage,
    meta: [
      SPONSORS_CONFIG.heading,
      SPONSORS_CONFIG.subheading,
      "Partner Roster: Pending Release",
    ],
    accentColor: "#60A5FA",
    secondaryColor: "#38BDF8",
    xPct: 88,
    yPct: 55,
  },
  {
    kind: "sector",
    id: "team",
    key: "sector-team",
    code: "CONSTELLATION 05",
    label: "Team",
    cosmicName: "Human Constellation",
    href: "/universe#team",
    ctaLabel: "Meet the Team",
    statusTag: "UNVEILING SOON",
    headline: TEAM_CONFIG.pendingTitle,
    description: TEAM_CONFIG.pendingMessage,
    meta: [
      TEAM_CONFIG.heading,
      TEAM_CONFIG.subheading,
      "Leadership & Organizers: Pending",
    ],
    accentColor: "#A855F7",
    secondaryColor: "#E879F9",
    xPct: 73,
    yPct: 69,
  },
  {
    kind: "sector",
    id: "contact",
    key: "sector-contact",
    code: "COMMS 06",
    label: "Contact",
    cosmicName: "Communication Beacon",
    href: "/contact",
    ctaLabel: "Open Comms Terminal",
    statusTag: "CHANNEL STANDBY",
    headline: CONTACT_CONFIG.pendingTitle,
    description: CONTACT_CONFIG.pendingMessage,
    meta: [
      SITE_INFO.venueLabel,
      SITE_INFO.contactStatusLabel,
      SITE_INFO.registrationNotice,
    ],
    accentColor: "#E879F9",
    secondaryColor: "#38BDF8",
    xPct: 88,
    yPct: 78,
  },
] as const;

const EVENT_CONSTELLATION_COORDS: readonly { xPct: number; yPct: number }[] = [
  { xPct: 12, yPct: 17 },
  { xPct: 27, yPct: 26 },
  { xPct: 11, yPct: 35 },
  { xPct: 26, yPct: 44 },
  { xPct: 11, yPct: 53 },
  { xPct: 26, yPct: 62 },
  { xPct: 12, yPct: 71 },
  { xPct: 27, yPct: 80 },
] as const;

export const SPATIAL_EVENTS: readonly SpatialEventNode[] = CONFIRMED_EVENTS.map(
  (evt, index) => {
    const coord = EVENT_CONSTELLATION_COORDS[index] ?? { xPct: 20, yPct: 50 };
    return {
      kind: "event",
      id: evt.id,
      key: `event-${evt.id}`,
      code: evt.code || `EVT-${String(index + 1).padStart(2, "0")}`,
      slug: evt.slug,
      name: evt.name,
      motif: evt.visualIdentity.motif,
      href: `/events/${evt.slug}`,
      accentColor: evt.constellationPosition.accentColor,
      secondaryColor: evt.visualIdentity.secondaryColor,
      xPct: coord.xPct,
      yPct: coord.yPct,
    };
  },
);

export const ALL_ORRERY_NODES: readonly (SpatialSectorNode | SpatialEventNode)[] = [
  ...SPATIAL_EVENTS,
  ...SPATIAL_SECTORS,
];
