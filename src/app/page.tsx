import type { Metadata } from "next";
import { CosmicSectionConduit } from "@/components/cosmic/CosmicSectionConduit";
import { EditorialAbout } from "@/components/home-editorial/EditorialAbout";
import { EditorialEvents } from "@/components/home-editorial/EditorialEvents";
import { EditorialExperiences } from "@/components/home-editorial/EditorialExperiences";
import { EditorialHero } from "@/components/home-editorial/EditorialHero";
import { EditorialSponsors } from "@/components/home-editorial/EditorialSponsors";
import { EditorialTeam } from "@/components/home-editorial/EditorialTeam";
import { MissionFlightTracker } from "@/components/home-editorial/MissionFlightTracker";
import { StarBirthExperienceSection } from "@/components/star-birth/StarBirthExperienceSection";
import { SITE_INFO } from "@/lib/navigation";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  description: `${SITE_INFO.name} (${SITE_INFO.theme}) at ${SITE_INFO.institution}: an interactive cosmic launch and festival mission across eight confirmed event worlds, workshops, visual archive, and festival identity.`,
};

/**
 * AKRITI 4.0 — MISSION GENESIS Homepage 7.0 (`/`).
 * Opens on the interactive AKRITI-IV spacecraft launchpad, transitions into Nebula Genesis orbit,
 * and continues smoothly through Eight Distinct Event Worlds and Mission Chapters.
 */
export default function HomePage() {
  return (
    <>
      <MissionFlightTracker />
      <EditorialHero />
      <CosmicSectionConduit variant="archive-to-constellation" />
      <StarBirthExperienceSection />
      <CosmicSectionConduit variant="constellation-to-universe" />
      <EditorialEvents />
      <CosmicSectionConduit variant="lab-to-orbit" />
      <EditorialExperiences />
      <CosmicSectionConduit variant="archive-to-constellation" />
      <EditorialAbout />
      <CosmicSectionConduit variant="orbit-to-archive" />
      <EditorialSponsors />
      <CosmicSectionConduit variant="comms-to-horizon" />
      <EditorialTeam />
    </>
  );
}
