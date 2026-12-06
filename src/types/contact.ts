export interface SocialChannel {
  id: string;
  label: string;
  url: string;
}

export interface EnquiryChannel {
  id: string;
  title: string;
  email: string | null;
  description: string | null;
}

export interface FestivalContactConfig {
  heading: string;
  subheading: string;
  pendingTitle: string;
  pendingMessage: string;
  officialEmail: string | null;
  officialPhone: string | null;
  address: string | null;
  socialLinks: readonly SocialChannel[];
  enquiryChannels: readonly EnquiryChannel[];
}
