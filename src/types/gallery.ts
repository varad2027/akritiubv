import type { PublicationState } from "@/types/festival";

export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string | null;
  category: string | null;
  editionYear?: string | null;
  credit?: string | null;
}

export interface GalleryConfig {
  publishState?: PublicationState;
  heading: string;
  subheading: string;
  pendingTitle: string;
  pendingMessage: string;
  items: readonly GalleryItem[];
}
