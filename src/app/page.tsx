import type { Metadata } from "next";
import { CosmicSectionConduit } from "@/components/cosmic/CosmicSectionConduit";
import { AboutSection } from "@/components/sections/AboutSection";
import { ClosingHorizonSection } from "@/components/sections/ClosingHorizonSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { HeroSection } from "@/components/sections/HeroSection";
import { HybridDiscoveryCoordinator } from "@/components/sections/HybridDiscoveryCoordinator";
import { SponsorsSection } from "@/components/sections/SponsorsSection";
import { TeamSection } from "@/components/sections/TeamSection";
import { WorkshopsSection } from "@/components/sections/WorkshopsSection";
import { SITE_INFO } from "@/lib/navigation";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  description: `Explore ${SITE_INFO.name} (${SITE_INFO.theme}) at ${SITE_INFO.institution}: interactive constellation, eight confirmed events, Mission Control, knowledge portals, and festival universe.`,
};

/**
 * AKRITI 4.0 — NEBULA GENESIS Homepage.
 * Integrates Phases 1–5 into one cohesive deep-space experience.
 */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <HybridDiscoveryCoordinator />
      <WorkshopsSection />
      <CosmicSectionConduit variant="lab-to-orbit" />
      <SponsorsSection />
      <CosmicSectionConduit variant="orbit-to-archive" />
      <GallerySection />
      <CosmicSectionConduit variant="archive-to-constellation" />
      <TeamSection />
      <CosmicSectionConduit variant="constellation-to-universe" />
      <AboutSection />
      <CosmicSectionConduit variant="origin-to-comms" />
      <ContactSection />
      <CosmicSectionConduit variant="comms-to-horizon" />
      <ClosingHorizonSection />
    </>
  );
}
