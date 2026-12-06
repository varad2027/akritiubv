import type { Metadata } from "next";
import { CosmicSectionConduit } from "@/components/cosmic/CosmicSectionConduit";
import { HeroSection } from "@/components/sections/HeroSection";
import { HomeActDiscoverySection } from "@/components/sections/HomeActDiscoverySection";
import { HomeActExperiencesSection } from "@/components/sections/HomeActExperiencesSection";
import { HomeActUniverseSection } from "@/components/sections/HomeActUniverseSection";
import { HomeActContinuationSection } from "@/components/sections/HomeActContinuationSection";
import { SITE_INFO } from "@/lib/navigation";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  description: `Explore ${SITE_INFO.name} (${SITE_INFO.theme}) at ${SITE_INFO.institution}: a five-act cosmic journey through the central stellar core, eight confirmed events, experimental experiences, alliances, and the Explore Universe Hub.`,
};

/**
 * AKRITI 4.0 — NEBULA GENESIS Home Destination (`/`).
 * Presents a continuous five-act cosmic journey:
 * Act I Genesis -> Act II Discovery -> Act III Experiences -> Act IV Universe -> Act V Continuation.
 */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CosmicSectionConduit variant="constellation-to-universe" />
      <HomeActDiscoverySection />
      <CosmicSectionConduit variant="lab-to-orbit" />
      <HomeActExperiencesSection />
      <CosmicSectionConduit variant="archive-to-constellation" />
      <HomeActUniverseSection />
      <CosmicSectionConduit variant="comms-to-horizon" />
      <HomeActContinuationSection />
    </>
  );
}
