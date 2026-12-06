import type { Metadata } from "next";
import { CosmicSectionConduit } from "@/components/cosmic/CosmicSectionConduit";
import { DestinationHeader } from "@/components/layout/DestinationHeader";
import { DestinationPager } from "@/components/layout/DestinationPager";
import { AboutSection } from "@/components/sections/AboutSection";
import { ClosingHorizonSection } from "@/components/sections/ClosingHorizonSection";
import { SponsorsSection } from "@/components/sections/SponsorsSection";
import { TeamSection } from "@/components/sections/TeamSection";
import { SITE_INFO } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Universe",
  alternates: {
    canonical: "/universe",
  },
  description: `Discover the origin, Orbital Alliances, Human Constellation team structure, and horizon behind ${SITE_INFO.name} (${SITE_INFO.theme}) at ${SITE_INFO.institution}.`,
};

export default function UniversePage() {
  return (
    <>
      <DestinationHeader
        sectorCode="SECTOR 04 // ORBITAL ALLIANCE SYSTEM"
        titlePrefix="Inside the"
        titleAccent="AKRITI Universe"
        subtitle="Trace the Genesis Chronicle of ICT MARJ, explore Orbital Alliance sponsor tracks, inspect the Human Constellation, and approach the Closing Horizon."
        currentLabel="Universe"
        accentColor="#A855F7"
        subSectors={[
          { id: "about", label: "Origin" },
          { id: "sponsors", label: "Alliances" },
          { id: "team", label: "Architects" },
          { id: "horizon", label: "Horizon" },
        ]}
      />
      <AboutSection />
      <CosmicSectionConduit variant="lab-to-orbit" />
      <SponsorsSection />
      <CosmicSectionConduit variant="archive-to-constellation" />
      <TeamSection />
      <CosmicSectionConduit variant="comms-to-horizon" />
      <ClosingHorizonSection />
      <DestinationPager currentId="universe" />
    </>
  );
}
