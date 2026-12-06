export type RegistrationStatus = "unavailable" | "open" | "closed";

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

export interface FestivalEvent {
  id: string;
  slug: string;
  code: string;
  name: string;
  description: string | null;
  category: string | null;
  date: string | null;
  time: string | null;
  venue: string | null;
  rules: readonly string[] | null;
  registrationStatus: RegistrationStatus;
  registrationUrl: string | null;
  constellationPosition: ConstellationNodeStyle;
  visualIdentity: EventVisualIdentity;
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
