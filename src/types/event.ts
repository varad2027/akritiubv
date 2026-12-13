import type { PublicationState, RegistrationStatus } from "@/types/festival";

export type { RegistrationStatus };

export type LabelPlacement = "top" | "bottom" | "left" | "right";

export type EventMotifId =
  | "lattice"
  | "compass"
  | "hex"
  | "flow"
  | "pulse"
  | "helix"
  | "prism"
  | "equilibrium";

export interface StarCoordinates {
  x: number;
  y: number;
  labelPlacement: LabelPlacement;
}

export interface ConstellationNodeStyle {
  desktop: StarCoordinates;
  mobile: StarCoordinates;
  accentColor: string;
  magnitude: "primary" | "secondary";
}

export interface EventVisualIdentity {
  motif: EventMotifId;
  secondaryColor: string;
}

export interface EventTeamSize {
  min: number;
  max: number;
  label?: string | null;
}

export interface EventRound {
  title: string;
  description: string;
}

export interface EventFaq {
  question: string;
  answer: string;
}

export interface EventCoordinator {
  name: string;
  role?: string | null;
  phone?: string | null;
  email?: string | null;
}

/**
 * Intrinsic operational definition for an event stored in the events catalog.
 * Schedule fields (`date`, `time`, `venue`, `dayLabel`, `scheduleStatus`) are
 * joined automatically from `FESTIVAL_SCHEDULE` in `src/data/schedule.ts`.
 */
export interface BaseFestivalEvent {
  id: string;
  slug: string;
  code: string;
  name: string;
  tagline?: string | null;
  description: string | null;
  category: string | null;
  publicationState?: PublicationState;
  eligibility?: string | null;
  teamSize?: EventTeamSize | null;
  registrationFee?: string | null;
  registrationDeadline?: string | null;
  registrationRequirements?: readonly string[] | null;
  rules: readonly string[] | null;
  rounds?: readonly EventRound[] | null;
  prizes?: readonly string[] | null;
  certificates?: string | null;
  faqs?: readonly EventFaq[] | null;
  coordinators?: readonly EventCoordinator[] | null;
  registrationStatus: RegistrationStatus;
  registrationUrl: string | null;
  constellationPosition: ConstellationNodeStyle;
  visualIdentity: EventVisualIdentity;
}

/**
 * Fully resolved event record consumed across UI components, with date/time/venue
 * hydrated from the single canonical schedule source (`FESTIVAL_SCHEDULE`).
 */
export interface FestivalEvent extends BaseFestivalEvent {
  date: string | null;
  time: string | null;
  venue: string | null;
  dayLabel?: string | null;
  scheduleStatus?: "pending" | "confirmed";
}

export interface CentralStarNode {
  id: string;
  name: string;
  theme: string;
  subtitle: string;
  desktop: { x: number; y: number };
  mobile: { x: number; y: number };
}

export interface ConstellationConnection {
  id: string;
  from: string;
  to: string;
  kind: "core-filament" | "constellation-bridge";
}
