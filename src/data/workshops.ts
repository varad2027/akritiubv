import type { FestivalWorkshop, WorkshopsConfig } from "@/types/workshop";

/**
 * Centralized workshops configuration.
 * Populate `items` only with officially confirmed ICT MARJ workshop records.
 */
export const WORKSHOPS_CONFIG: WorkshopsConfig = {
  publishState: "unpublished",
  heading: "Enter the Knowledge Portals",
  subheading: "Explore new ideas. Discover new possibilities.",
  pendingTitle: "Workshops Coming Soon",
  pendingMessage:
    "Official hands-on workshops, mentor-led masterclasses, and technical lab sessions for AKRITI 4.0 at ICT MARJ will be published here once confirmed.",
  items: [],
};

export function hasConfirmedWorkshops(
  config: WorkshopsConfig = WORKSHOPS_CONFIG,
): boolean {
  return config.items.length > 0;
}

export function getWorkshopBySlug(slug: string): FestivalWorkshop | undefined {
  return WORKSHOPS_CONFIG.items.find((workshop) => workshop.slug === slug);
}
