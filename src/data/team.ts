import type { TeamConfig } from "@/types/team";

/**
 * Centralized organising team configuration.
 * Populate `members` only with confirmed ICT MARJ student leads and coordinators.
 */
export const TEAM_CONFIG: TeamConfig = {
  publishState: "unpublished",
  heading: "The Architects",
  subheading: "The people bringing NEBULA GENESIS to life.",
  pendingTitle: "Meet the Team Soon",
  pendingMessage:
    "The organizing council, technical leads, and creative architects behind AKRITI 4.0 at ICT MARJ will be unveiled here shortly.",
  members: [],
};

export function hasConfirmedTeamMembers(
  config: TeamConfig = TEAM_CONFIG,
): boolean {
  return config.members.length > 0;
}
