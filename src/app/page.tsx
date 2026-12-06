import type { Metadata } from "next";
import { HeroSection } from "@/components/sections/HeroSection";
import { HomeHighlightsSection } from "@/components/sections/HomeHighlightsSection";
import { SITE_INFO } from "@/lib/navigation";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  description: `Explore ${SITE_INFO.name} (${SITE_INFO.theme}) at ${SITE_INFO.institution}: central festival star, key highlights, eight confirmed events, and cosmic navigation hub.`,
};

/**
 * AKRITI 4.0 — NEBULA GENESIS Home Destination (`/`).
 * Combines the Stellar Birth Hero with focused destination gateways and confirmed event portals.
 */
export default function HomePage() {
  return (
    <>
      <HeroSection />
      <HomeHighlightsSection />
    </>
  );
}
