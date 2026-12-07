import type { Metadata } from "next";
import { NebulaGenesisHome } from "@/components/home-universe/NebulaGenesisHome";
import { SITE_INFO } from "@/lib/navigation";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  description: `Enter ${SITE_INFO.name} (${SITE_INFO.theme}) at ${SITE_INFO.institution}: explore an interactive spatial universe featuring the Genesis Singularity, eight confirmed event worlds, and direct portals across the festival.`,
};

/**
 * AKRITI 4.0 — NEBULA GENESIS Spatial Universe Homepage (`/`).
 * Replaces linear section stacks with an interconnected spatial environment
 * centering on the Genesis Singularity, flanked by 8 confirmed Event Worlds,
 * 6 destination portals, and dedicated mobile touch exploration.
 */
export default function HomePage() {
  return <NebulaGenesisHome />;
}
