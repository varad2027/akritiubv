import type { PublicationState } from "@/types/festival";

export interface TeamMemberContactLinks {
  email: string | null;
  linkedin: string | null;
  github: string | null;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string | null;
  clusterId?:
    | "council"
    | "tech"
    | "creative"
    | "ops"
    | "outreach"
    | "logistics"
    | null;
  yearOrDesignation?: string | null;
  isLead?: boolean;
  image: string | null;
  bio: string | null;
  contactLinks: TeamMemberContactLinks | null;
}

export interface TeamConfig {
  publishState?: PublicationState;
  heading: string;
  subheading: string;
  pendingTitle: string;
  pendingMessage: string;
  members: readonly TeamMember[];
}
