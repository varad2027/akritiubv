import type { FestivalContactConfig } from "@/types/contact";
import type { FestivalConfig, PublicationState } from "@/types/festival";

/**
 * Single central festival configuration (`src/data/festival.ts`).
 * Controls edition identity, date/venue publication states, important dates/milestones,
 * global registration posture, canonical SEO URL, and Genesis Chronicle chapters.
 * Unknown factual information stays strictly in unpublished / pending states.
 */
export const FESTIVAL_CONFIG: FestivalConfig = {
  name: "AKRITI 4.0",
  editionLabel: "Edition IV",
  theme: "NEBULA GENESIS",
  creativeDirection: "STELLAR BIRTH",
  institution: "ICT MARJ",
  institutionFullName: null,
  tagline: "THE BIRTH OF INNOVATION",
  subtitle:
    "Where science, engineering, creativity and technology converge at AKRITI 4.0, the technical festival of ICT MARJ.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  dates: {
    state: "unpublished",
    label: "DATES: TBA",
    startDate: null,
    endDate: null,
    pendingLabel: "DATES: TBA",
  },

  venue: {
    state: "unpublished",
    label: "ICT MARJ CAMPUS // VENUE DETAILS TBA",
    campus: null,
    address: null,
    pendingLabel: "ICT MARJ CAMPUS // VENUE DETAILS TBA",
  },

  milestonesState: "unpublished",
  milestones: [],

  registration: {
    state: "unavailable",
    ctaLabel: "Register",
    badgeLabel: "Soon",
    noticeTitle: "Registration Unavailable",
    notice:
      "Registration is currently unavailable. Official registration will open once official dates and backend integration are active.",
    portalUrl: null,
    opensLabel: null,
    closesLabel: null,
  },

  contactPendingLabel: "Contact: Official Details Coming Soon",
  contactOnlineLabel: "Contact: Official Channels Active",

  chronicleChapters: [
    {
      index: "01",
      label: "Chapter 01 — The Origin",
      navTitle: "The Origin",
      title: "AKRITI 4.0",
      copy: "AKRITI 4.0 is the technical festival organized by ICT MARJ—a gathering space designed for technical curiosity, friendly competition, and collaborative problem-solving across disciplines.",
      statusTag: "Identity Confirmed · ICT MARJ",
      accentColor: "#38BDF8",
      secondaryColor: "#7C3AED",
      orbScale: 1.0,
      objectPosition: "60% 48%",
      glowGradient:
        "radial-gradient(circle, rgba(56,189,248,0.22) 0%, rgba(124,58,237,0.14) 55%, transparent 78%)",
    },
    {
      index: "02",
      label: "Chapter 02 — The Convergence",
      navTitle: "Convergence",
      title: "NEBULA GENESIS",
      copy: "NEBULA GENESIS draws from stellar birth: the moment dispersed matter coalesces under gravity to ignite a newborn star. It frames the festival as an origin point where engineering, science, and creativity converge.",
      statusTag: "Theme Active · Stellar Birth",
      accentColor: "#A855F7",
      secondaryColor: "#E879F9",
      orbScale: 1.07,
      objectPosition: "66% 45%",
      glowGradient:
        "radial-gradient(circle, rgba(168,85,247,0.28) 0%, rgba(232,121,249,0.16) 55%, transparent 78%)",
    },
    {
      index: "03",
      label: "Chapter 03 — The Genesis",
      navTitle: "The Genesis",
      title: "ICT MARJ",
      copy: "Presented under the banner of ICT MARJ, AKRITI 4.0 unites eight confirmed discoveries alongside upcoming workshops, alliances, and campus experiences as official details are finalized.",
      statusTag: null,
      accentColor: "#F97316",
      secondaryColor: "#38BDF8",
      orbScale: 1.13,
      objectPosition: "68% 46%",
      glowGradient:
        "radial-gradient(circle, rgba(249,115,22,0.28) 0%, rgba(168,85,247,0.18) 54%, transparent 80%)",
    },
  ],
};

export function getFestivalDatesDisplay(
  config: FestivalConfig = FESTIVAL_CONFIG,
): string {
  if (config.dates.state === "unpublished") {
    return config.dates.pendingLabel;
  }
  return config.dates.label;
}

export function getFestivalVenueDisplay(
  config: FestivalConfig = FESTIVAL_CONFIG,
): string {
  if (config.venue.state === "unpublished") {
    return config.venue.pendingLabel;
  }
  return config.venue.label;
}

export function hasVerifiedContactInfo(contact: FestivalContactConfig): boolean {
  return Boolean(
    contact.officialEmail ||
      contact.officialPhone ||
      contact.address ||
      contact.socialLinks.length > 0 ||
      contact.enquiryChannels.length > 0,
  );
}

export function getPublicationBadgeLabel(state: PublicationState): string {
  if (state === "published") return "Confirmed";
  if (state === "partial") return "Partially Released";
  return "Pending Confirmation";
}
