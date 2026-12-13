import { CONTACT_CONFIG, hasConfirmedContact } from "@/data/contact";
import {
  FESTIVAL_CONFIG,
  getFestivalDatesDisplay,
  getFestivalVenueDisplay,
} from "@/data/festival";

export type DestinationId =
  | "home"
  | "events"
  | "experiences"
  | "universe"
  | "contact";

export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export interface CosmicDestination {
  id: DestinationId;
  code: string;
  label: string;
  cosmicName: string;
  href: string;
  description: string;
  subSectors: readonly string[];
  accentColor: string;
  secondaryColor: string;
}

export const OPEN_UNIVERSE_HUB_EVENT = "akriti:open-universe-hub";
export const OPEN_COMMAND_PALETTE_EVENT = "akriti:open-command-palette";

export interface SectorCommandItem {
  id: string;
  label: string;
  category: "Section";
  description: string;
  href: string;
  accentColor: string;
  keywords: string;
}

export const COMMAND_SECTION_ITEMS: readonly SectorCommandItem[] = [
  {
    id: "cmd-star-birth",
    label: "Star Birth — 3D Stellar Nursery",
    category: "Section",
    description: "Interactive 6-stage 3D journey from molecular cloud to newborn star",
    href: "/#star-birth",
    accentColor: "#38BDF8",
    keywords: "star birth nursery molecular cloud protostar fusion jets 3d",
  },
  {
    id: "cmd-constellation",
    label: "Constellation Explorer",
    category: "Section",
    description: "Interactive 8-star event map inside Events",
    href: "/events#constellation",
    accentColor: "#38BDF8",
    keywords: "stars map filaments nodes constellation",
  },
  {
    id: "cmd-events-grid",
    label: "8 Confirmed Events",
    category: "Section",
    description: "Searchable cards and previews for all confirmed events",
    href: "/events#events",
    accentColor: "#A855F7",
    keywords: "discoveries grid search bingo treasure pictionary",
  },
  {
    id: "cmd-schedule",
    label: "Mission Control",
    category: "Section",
    description: "Festival trajectory and schedule status",
    href: "/events#schedule",
    accentColor: "#38BDF8",
    keywords: "schedule timeline trajectory dates",
  },
  {
    id: "cmd-workshops",
    label: "Workshops & Research Chamber",
    category: "Section",
    description: "Harmonic oscilloscope laboratory inside Experiences",
    href: "/experiences#workshops",
    accentColor: "#22D3EE",
    keywords: "workshops lab research harmonic chamber",
  },
  {
    id: "cmd-gallery",
    label: "Visual Archive",
    category: "Section",
    description: "Deep-space concept artwork and lightbox viewer",
    href: "/experiences#gallery",
    accentColor: "#E879F9",
    keywords: "gallery artwork plates archive images",
  },
  {
    id: "cmd-about",
    label: "The Genesis Chronicle",
    category: "Section",
    description: "Origin story of AKRITI 4.0 and ICT MARJ",
    href: "/universe#about",
    accentColor: "#F97316",
    keywords: "about origin chronicle story ict marj",
  },
  {
    id: "cmd-sponsors",
    label: "Orbital Alliances",
    category: "Section",
    description: "Sponsor orbital tracks and partner inquiries",
    href: "/universe#sponsors",
    accentColor: "#38BDF8",
    keywords: "sponsors partners alliances",
  },
  {
    id: "cmd-team",
    label: "The Architects",
    category: "Section",
    description: "Human Constellation organizing role clusters",
    href: "/universe#team",
    accentColor: "#A855F7",
    keywords: "team organizers council committees",
  },
  {
    id: "cmd-horizon",
    label: "Closing Horizon",
    category: "Section",
    description: "Final beacon convergence arc in Universe",
    href: "/universe#horizon",
    accentColor: "#F97316",
    keywords: "horizon finale convergence beacon",
  },
] as const;

export const SITE_INFO = {
  name: FESTIVAL_CONFIG.name,
  editionLabel: FESTIVAL_CONFIG.editionLabel,
  theme: FESTIVAL_CONFIG.theme,
  creativeDirection: FESTIVAL_CONFIG.creativeDirection,
  institution: FESTIVAL_CONFIG.institution,
  tagline: FESTIVAL_CONFIG.tagline,
  subtitle: FESTIVAL_CONFIG.subtitle,
  datesLabel: getFestivalDatesDisplay(FESTIVAL_CONFIG),
  venueLabel: getFestivalVenueDisplay(FESTIVAL_CONFIG),
  contactStatusLabel: hasConfirmedContact(CONTACT_CONFIG)
    ? FESTIVAL_CONFIG.contactOnlineLabel
    : FESTIVAL_CONFIG.contactPendingLabel,
  registrationNotice: FESTIVAL_CONFIG.registration.notice,
  registrationState: FESTIVAL_CONFIG.registration.state,
} as const;

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { id: "home", label: "Home", href: "/" },
  { id: "star-birth", label: "Star Birth", href: "/#star-birth" },
  { id: "events", label: "Events", href: "/events" },
  { id: "experiences", label: "Experiences", href: "/experiences" },
  { id: "universe", label: "Universe", href: "/universe" },
  { id: "contact", label: "Contact", href: "/contact" },
] as const;

export const COSMIC_DESTINATIONS: readonly CosmicDestination[] = [
  {
    id: "home",
    code: "SECTOR 01",
    label: "Home",
    cosmicName: "Central Origin Star",
    href: "/",
    description:
      "Festival identity, newborn stellar core, confirmed highlights, and origin overview of AKRITI 4.0.",
    subSectors: ["Nebula Genesis Hero", "Key Highlights", "Portal Gateways"],
    accentColor: "#F97316",
    secondaryColor: "#A855F7",
  },
  {
    id: "events",
    code: "SECTOR 02",
    label: "Events",
    cosmicName: "Constellation Cluster",
    href: "/events",
    description:
      "Interactive 8-star constellation explorer, event discovery previews, individual detail routes, and schedule trajectory.",
    subSectors: ["Constellation Map", "8 Confirmed Events", "Mission Control"],
    accentColor: "#38BDF8",
    secondaryColor: "#7C3AED",
  },
  {
    id: "experiences",
    code: "SECTOR 03",
    label: "Experiences",
    cosmicName: "Experimental Research Nebula",
    href: "/experiences",
    description:
      "Experimental research chamber oscilloscope bench paired with the deep-space visual archive & lightbox.",
    subSectors: ["Knowledge Portals", "Harmonic Chamber", "Visual Archive"],
    accentColor: "#22D3EE",
    secondaryColor: "#E879F9",
  },
  {
    id: "universe",
    code: "SECTOR 04",
    label: "Universe",
    cosmicName: "Orbital Alliance System",
    href: "/universe",
    description:
      "The Genesis Chronicle, Orbital Alliance sponsor tracks, Human Constellation role clusters, and closing horizon.",
    subSectors: ["The Origin", "The Alliances", "The Architects", "Horizon"],
    accentColor: "#A855F7",
    secondaryColor: "#38BDF8",
  },
  {
    id: "contact",
    code: "SECTOR 05",
    label: "Contact",
    cosmicName: "Communication Beacon",
    href: "/contact",
    description:
      "Subspace comms terminal, ICT MARJ coordination status, and verified official channel disclosures.",
    subSectors: ["Comms Terminal", "Carrier Handshake", "Official Status"],
    accentColor: "#F97316",
    secondaryColor: "#38BDF8",
  },
] as const;

export const LEGACY_HASH_TO_ROUTE: Record<string, string> = {
  hero: "/",
  "star-birth": "/#star-birth",
  constellation: "/events#constellation",
  events: "/events#events",
  schedule: "/events#schedule",
  workshops: "/experiences#workshops",
  gallery: "/experiences#gallery",
  about: "/universe#about",
  sponsors: "/universe#sponsors",
  team: "/universe#team",
  horizon: "/universe#horizon",
  contact: "/contact#contact",
};

export const ALL_SECTION_ITEMS: readonly NavItem[] = [
  { id: "hero", label: "Hero", href: "/#hero" },
  { id: "star-birth", label: "Star Birth", href: "/#star-birth" },
  { id: "home-events", label: "Events Overview", href: "/#home-events" },
  { id: "home-experiences", label: "Experiences Overview", href: "/#home-experiences" },
  { id: "home-about", label: "About AKRITI", href: "/#home-about" },
  { id: "home-sponsors", label: "Sponsors Overview", href: "/#home-sponsors" },
  { id: "home-team", label: "Team Overview", href: "/#home-team" },
  { id: "constellation", label: "Constellation", href: "/events#constellation" },
  { id: "events", label: "Events", href: "/events#events" },
  { id: "schedule", label: "Schedule", href: "/events#schedule" },
  { id: "workshops", label: "Workshops", href: "/experiences#workshops" },
  { id: "gallery", label: "Gallery", href: "/experiences#gallery" },
  { id: "about", label: "About", href: "/universe#about" },
  { id: "sponsors", label: "Sponsors", href: "/universe#sponsors" },
  { id: "team", label: "Team", href: "/universe#team" },
  { id: "horizon", label: "Horizon", href: "/universe#horizon" },
  { id: "contact", label: "Contact", href: "/contact#contact" },
] as const;

export const FOOTER_GROUPS = {
  navigation: [
    { label: "Home — Stellar Birth", href: "/" },
    { label: "3D Star Birth Experience", href: "/#star-birth" },
    { label: "Constellation Map", href: "/events#constellation" },
    { label: "Event Discovery", href: "/events#events" },
    { label: "Mission Control", href: "/events#schedule" },
    { label: "Knowledge Portals", href: "/experiences#workshops" },
    { label: "Visual Archive", href: "/experiences#gallery" },
  ],
  universe: [
    { label: "The Origin", href: "/universe#about" },
    { label: "The Alliances", href: "/universe#sponsors" },
    { label: "The Architects", href: "/universe#team" },
    { label: "Beyond the Horizon", href: "/universe#horizon" },
    { label: "Establish Connection", href: "/contact" },
  ],
} as const;
