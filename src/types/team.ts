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
  image: string | null;
  bio: string | null;
  contactLinks: TeamMemberContactLinks | null;
}

export interface TeamConfig {
  heading: string;
  subheading: string;
  pendingTitle: string;
  pendingMessage: string;
  members: readonly TeamMember[];
}
