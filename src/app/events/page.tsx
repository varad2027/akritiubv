import type { Metadata } from "next";
import { DestinationHeader } from "@/components/layout/DestinationHeader";
import { DestinationPager } from "@/components/layout/DestinationPager";
import { HybridDiscoveryCoordinator } from "@/components/sections/HybridDiscoveryCoordinator";
import { SITE_INFO } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Events & Constellation",
  alternates: {
    canonical: "/events",
  },
  description: `Explore the interactive 8-star constellation, discover all eight confirmed ${SITE_INFO.name} competitions, and preview the Mission Control trajectory.`,
};

export default function EventsPage() {
  return (
    <>
      <DestinationHeader
        sectorCode="SECTOR 02 // CONSTELLATION CLUSTER"
        titlePrefix="Events &"
        titleAccent="Constellation"
        subtitle="Trace orbital filaments across all eight confirmed AKRITI 4.0 events, inspect live event previews, or explore the Mission Control discovery trajectory."
        currentLabel="Events"
        accentColor="#38BDF8"
        subSectors={[
          { id: "constellation", label: "Constellation" },
          { id: "events", label: "8 Discoveries" },
          { id: "schedule", label: "Mission Control" },
        ]}
      />
      <HybridDiscoveryCoordinator />
      <DestinationPager currentId="events" />
    </>
  );
}
