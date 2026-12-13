export type PublicationState = "unpublished" | "partial" | "published";

export type RegistrationStatus = "unavailable" | "open" | "closed";

export interface FestivalDatesConfig {
  state: PublicationState;
  label: string;
  startDate: string | null;
  endDate: string | null;
  pendingLabel: string;
}

export interface FestivalVenueConfig {
  state: PublicationState;
  label: string;
  campus: string | null;
  address: string | null;
  pendingLabel: string;
}

export interface FestivalMilestone {
  id: string;
  label: string;
  category: "registration" | "schedule" | "ceremony" | "workshop" | "other";
  dateLabel: string | null;
  timeLabel?: string | null;
  status: "pending" | "confirmed" | "completed";
  description?: string | null;
}

export interface FestivalRegistrationConfig {
  state: RegistrationStatus;
  ctaLabel: string;
  badgeLabel: string;
  noticeTitle: string;
  notice: string;
  portalUrl: string | null;
  opensLabel: string | null;
  closesLabel: string | null;
}

export interface FestivalAboutChapter {
  index: string;
  label: string;
  navTitle: string;
  title: string;
  copy: string;
  statusTag: string | null;
  accentColor: string;
  secondaryColor: string;
  orbScale: number;
  objectPosition: string;
  glowGradient: string;
}

export interface FestivalConfig {
  name: string;
  editionLabel: string;
  theme: string;
  creativeDirection: string;
  institution: string;
  institutionFullName: string | null;
  tagline: string;
  subtitle: string;
  siteUrl: string;
  dates: FestivalDatesConfig;
  venue: FestivalVenueConfig;
  milestonesState: PublicationState;
  milestones: readonly FestivalMilestone[];
  registration: FestivalRegistrationConfig;
  contactPendingLabel: string;
  contactOnlineLabel: string;
  chronicleChapters: readonly FestivalAboutChapter[];
}
