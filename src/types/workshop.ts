export type WorkshopStatus = "pending" | "confirmed" | "closed";

export interface FestivalWorkshop {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  instructor: string | null;
  date: string | null;
  time: string | null;
  venue: string | null;
  registrationUrl: string | null;
  image: string | null;
  status: WorkshopStatus;
}

export interface WorkshopsConfig {
  heading: string;
  subheading: string;
  pendingTitle: string;
  pendingMessage: string;
  items: readonly FestivalWorkshop[];
}
