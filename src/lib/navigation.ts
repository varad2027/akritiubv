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

export const SITE_INFO = {
  name: "AKRITI 4.0",
  theme: "NEBULA GENESIS",
  creativeDirection: "STELLAR BIRTH",
  institution: "ICT MARJ",
  tagline: "THE BIRTH OF INNOVATION",
  subtitle:
    "Where science, engineering, creativity and technology converge at AKRITI 4.0, the technical festival of ICT MARJ.",
  datesLabel: "DATES: TBA",
  venueLabel: "ICT MARJ CAMPUS // VENUE DETAILS TBA",
  contactStatusLabel: "Contact: Official Details Coming Soon",
  registrationNotice:
    "Registration is currently unavailable. Official registration will open once official dates and backend integration are active.",
} as const;

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { id: "home", label: "Home", href: "/" },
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
  { id: "hero", label: "Genesis", href: "/#hero" },
  { id: "home-highlights", label: "Highlights", href: "/#home-highlights" },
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
