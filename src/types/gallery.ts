export interface GalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string | null;
  category: string | null;
}

export interface GalleryConfig {
  heading: string;
  subheading: string;
  pendingTitle: string;
  pendingMessage: string;
  items: readonly GalleryItem[];
}
