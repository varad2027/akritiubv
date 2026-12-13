import { hasVerifiedContactInfo } from "@/data/festival";
import type { FestivalContactConfig } from "@/types/contact";

/**
 * Centralized official contact configuration.
 * Populate email, phone, campus desk details, and social channels only when verified.
 */
export const CONTACT_CONFIG: FestivalContactConfig = {
  publishState: "unpublished",
  heading: "Establish Connection",
  subheading: "Every great collaboration begins with a conversation.",
  pendingTitle: "Contact Information Coming Soon",
  pendingMessage:
    "Verified official email addresses, telephone numbers, social channels, and campus inquiry desks for AKRITI 4.0 at ICT MARJ are being finalized.",
  officialEmail: null,
  officialPhone: null,
  address: null,
  deskHours: null,
  socialLinks: [],
  enquiryChannels: [],
};

export function hasConfirmedContact(
  config: FestivalContactConfig = CONTACT_CONFIG,
): boolean {
  return hasVerifiedContactInfo(config);
}
