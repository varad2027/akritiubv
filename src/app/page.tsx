import type { Metadata } from "next";
import { EditorialAbout } from "@/components/home-editorial/EditorialAbout";
import { EditorialEvents } from "@/components/home-editorial/EditorialEvents";
import { EditorialExperiences } from "@/components/home-editorial/EditorialExperiences";
import { EditorialHero } from "@/components/home-editorial/EditorialHero";
import { EditorialSponsors } from "@/components/home-editorial/EditorialSponsors";
import { EditorialTeam } from "@/components/home-editorial/EditorialTeam";
import { SITE_INFO } from "@/lib/navigation";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  description: `${SITE_INFO.name} (${SITE_INFO.theme}) at ${SITE_INFO.institution}: eight confirmed competitions, upcoming workshops, visual archive, and festival details.`,
};

/**
 * AKRITI 4.0 — NEBULA GENESIS Editorial Homepage (`/`).
 * Structured with restraint and clear visual hierarchy:
 * Hero -> Events -> Experiences -> About -> Sponsors -> Team -> Footer.
 */
export default function HomePage() {
  return (
    <>
      <EditorialHero />
      <EditorialEvents />
      <EditorialExperiences />
      <EditorialAbout />
      <EditorialSponsors />
      <EditorialTeam />
    </>
  );
}
