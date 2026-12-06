import type { Metadata } from "next";
import { CosmicSectionConduit } from "@/components/cosmic/CosmicSectionConduit";
import { DestinationHeader } from "@/components/layout/DestinationHeader";
import { DestinationPager } from "@/components/layout/DestinationPager";
import { GallerySection } from "@/components/sections/GallerySection";
import { WorkshopsSection } from "@/components/sections/WorkshopsSection";
import { SITE_INFO } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Experiences",
  alternates: {
    canonical: "/experiences",
  },
  description: `Enter ${SITE_INFO.name}'s Experimental Research Chamber (Workshops) and Deep-Space Visual Archive (Gallery).`,
};

export default function ExperiencesPage() {
  return (
    <>
      <DestinationHeader
        sectorCode="SECTOR 03 // RESEARCH NEBULA"
        titlePrefix="Knowledge Portals &"
        titleAccent="Experiences"
        subtitle="Calibrate harmonic telemetry inside the Experimental Research Chamber and inspect concept artwork inside the Deep-Space Visual Archive."
        currentLabel="Experiences"
        accentColor="#22D3EE"
        subSectors={[
          { id: "workshops", label: "Workshops" },
          { id: "gallery", label: "Visual Archive" },
        ]}
      />
      <WorkshopsSection />
      <CosmicSectionConduit variant="orbit-to-archive" />
      <GallerySection />
      <DestinationPager currentId="experiences" />
    </>
  );
}
