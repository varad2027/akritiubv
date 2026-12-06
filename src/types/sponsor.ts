export interface FestivalSponsor {
  id: string;
  name: string;
  logo: string | null;
  websiteUrl: string | null;
  tier: string | null;
  description: string | null;
}

export interface SponsorsConfig {
  heading: string;
  subheading: string;
  pendingTitle: string;
  pendingMessage: string;
  items: readonly FestivalSponsor[];
}
