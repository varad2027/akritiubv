import type { PublicationState } from "@/types/festival";

export interface FestivalSponsor {
  id: string;
  name: string;
  logo: string | null;
  websiteUrl: string | null;
  tier: string | null;
  trackId?: "orbit-1" | "orbit-2" | "orbit-3" | "orbit-4" | null;
  description: string | null;
}

export interface SponsorsConfig {
  publishState?: PublicationState;
  heading: string;
  subheading: string;
  pendingTitle: string;
  pendingMessage: string;
  items: readonly FestivalSponsor[];
}
