export interface NavItem {
  id: string;
  label: string;
  href: string;
}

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
  { id: "hero", label: "Genesis", href: "#hero" },
  { id: "constellation", label: "Constellation", href: "#constellation" },
  { id: "events", label: "Events", href: "#events" },
  { id: "schedule", label: "Schedule", href: "#schedule" },
  { id: "workshops", label: "Workshops", href: "#workshops" },
  { id: "contact", label: "Contact", href: "#contact" },
] as const;

export const UNIVERSE_NAV_ITEMS: readonly NavItem[] = [
  { id: "sponsors", label: "Sponsors", href: "#sponsors" },
  { id: "gallery", label: "Gallery", href: "#gallery" },
  { id: "team", label: "Team", href: "#team" },
  { id: "about", label: "About", href: "#about" },
  { id: "horizon", label: "Horizon", href: "#horizon" },
] as const;

export const ALL_SECTION_ITEMS: readonly NavItem[] = [
  { id: "hero", label: "Genesis", href: "#hero" },
  { id: "constellation", label: "Constellation", href: "#constellation" },
  { id: "events", label: "Events", href: "#events" },
  { id: "schedule", label: "Schedule", href: "#schedule" },
  { id: "workshops", label: "Workshops", href: "#workshops" },
  { id: "sponsors", label: "Sponsors", href: "#sponsors" },
  { id: "gallery", label: "Gallery", href: "#gallery" },
  { id: "team", label: "Team", href: "#team" },
  { id: "about", label: "About", href: "#about" },
  { id: "contact", label: "Contact", href: "#contact" },
  { id: "horizon", label: "Horizon", href: "#horizon" },
] as const;

export const FOOTER_GROUPS = {
  navigation: [
    { label: "Stellar Birth", href: "/#hero" },
    { label: "Constellation Map", href: "/#constellation" },
    { label: "Event Discovery", href: "/#events" },
    { label: "Mission Control", href: "/#schedule" },
    { label: "Knowledge Portals", href: "/#workshops" },
  ],
  universe: [
    { label: "The Alliances", href: "/#sponsors" },
    { label: "Gallery", href: "/#gallery" },
    { label: "The Architects", href: "/#team" },
    { label: "The Origin", href: "/#about" },
    { label: "Establish Connection", href: "/#contact" },
    { label: "Beyond the Horizon", href: "/#horizon" },
  ],
} as const;
