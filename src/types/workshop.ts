import type { PublicationState, RegistrationStatus } from "@/types/festival";

export type WorkshopStatus = "pending" | "confirmed" | "closed";

export interface FestivalWorkshop {
  id: string;
  slug: string;
  title: string;
  category?: string | null;
  description: string | null;
  instructor: string | null;
  instructorRole?: string | null;
  instructorBio?: string | null;
  eligibility?: string | null;
  prerequisites?: string | null;
  duration?: string | null;
  capacity?: number | null;
  fee?: string | null;
  materialsRequired?: readonly string[] | null;
  date: string | null;
  time: string | null;
  venue: string | null;
  registrationStatus?: RegistrationStatus;
  registrationUrl: string | null;
  image: string | null;
  status: WorkshopStatus;
}

export interface WorkshopsConfig {
  publishState?: PublicationState;
  heading: string;
  subheading: string;
  pendingTitle: string;
  pendingMessage: string;
  items: readonly FestivalWorkshop[];
}
