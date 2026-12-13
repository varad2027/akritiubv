import type { SponsorsConfig } from "@/types/sponsor";

/**
 * Centralized sponsors & partners configuration.
 * Populate `items` and optional `tier` / `trackId` labels only with officially confirmed alliances.
 */
export const SPONSORS_CONFIG: SponsorsConfig = {
  publishState: "unpublished",
  heading: "The Alliances",
  subheading: "Together, we make extraordinary ideas possible.",
  pendingTitle: "Alliance Signals Awaiting Confirmation",
  pendingMessage:
    "Official partners, sponsors, and ecosystem collaborators supporting AKRITI 4.0 at ICT MARJ will be showcased here once finalized.",
  items: [],
};

export function hasConfirmedSponsors(
  config: SponsorsConfig = SPONSORS_CONFIG,
): boolean {
  return config.items.length > 0;
}
