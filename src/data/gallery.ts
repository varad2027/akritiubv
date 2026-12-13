import type { GalleryConfig } from "@/types/gallery";

/**
 * Centralized gallery configuration.
 * Populate `items` strictly with genuine, verified AKRITI festival photographs.
 */
export const GALLERY_CONFIG: GalleryConfig = {
  publishState: "unpublished",
  heading: "Memories of the Universe",
  subheading: "Every discovery leaves a trace.",
  pendingTitle: "The Gallery Is Preparing for Launch",
  pendingMessage:
    "Verified festival photography and official visual archives for AKRITI 4.0 at ICT MARJ will appear here once curated and released.",
  items: [],
};

export function hasVerifiedGalleryItems(
  config: GalleryConfig = GALLERY_CONFIG,
): boolean {
  return config.items.length > 0;
}
