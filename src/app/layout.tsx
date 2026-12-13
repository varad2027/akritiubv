import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import Script from "next/script";
import { CinematicIntro } from "@/components/cosmic/CinematicIntro";
import { CosmicBackdrop } from "@/components/cosmic/CosmicBackdrop";
import { CosmicLaserCursor } from "@/components/cosmic/CosmicLaserCursor";
import { CosmicParticles } from "@/components/cosmic/CosmicParticles";
import { HiddenCelestialAnomalies } from "@/components/cosmic/HiddenCelestialAnomalies";
import { PageTransition } from "@/components/cosmic/PageTransition";
import { PageTransitionProvider } from "@/components/cosmic/PageTransitionProvider";
import { UniverseProvider } from "@/components/cosmic/UniverseContext";
import { MissionGateProvider } from "@/components/launch-gate/MissionGateContext";
import { MissionLaunchGate } from "@/components/launch-gate/MissionLaunchGate";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SkipToContent } from "@/components/layout/SkipToContent";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { MISSION_LAUNCH_STORAGE_KEY } from "@/lib/motion";
import { SITE_INFO } from "@/lib/navigation";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_INFO.name} | ${SITE_INFO.theme} — ${SITE_INFO.institution}`,
    template: `%s | ${SITE_INFO.name} — ${SITE_INFO.institution}`,
  },
  description: `${SITE_INFO.name}: ${SITE_INFO.theme} — ${SITE_INFO.tagline}. ${SITE_INFO.subtitle}`,
  keywords: [
    "AKRITI 4.0",
    "ICT MARJ",
    "Nebula Genesis",
    "Mission Genesis",
    "Technical Festival",
    "Engineering",
    "Innovation",
  ],
  openGraph: {
    type: "website",
    siteName: `${SITE_INFO.name} — ${SITE_INFO.institution}`,
    title: `${SITE_INFO.name} | ${SITE_INFO.theme} — ${SITE_INFO.institution}`,
    description: `${SITE_INFO.name}: ${SITE_INFO.theme} — ${SITE_INFO.tagline}. ${SITE_INFO.subtitle}`,
    images: [
      {
        url: "/images/nebula-genesis-hero.jpg",
        width: 1408,
        height: 768,
        alt: `${SITE_INFO.name} — ${SITE_INFO.theme} newborn star artwork`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_INFO.name} | ${SITE_INFO.theme} — ${SITE_INFO.institution}`,
    description: `${SITE_INFO.name}: ${SITE_INFO.theme} — ${SITE_INFO.tagline}.`,
    images: ["/images/nebula-genesis-hero.jpg"],
  },
};

const MISSION_GATE_PREPAINT_SCRIPT = `(function(){try{var l=window.sessionStorage.getItem('${MISSION_LAUNCH_STORAGE_KEY}')==='1';document.documentElement.dataset.missionGate=l?'unlocked':'locked';}catch(e){document.documentElement.dataset.missionGate='locked';}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="relative flex min-h-full flex-col bg-[var(--bg-void)] text-[var(--text-primary)] selection:bg-[var(--accent-purple)]/40 selection:text-white">
        <Script id="akriti-mission-gate-guard" strategy="beforeInteractive">
          {MISSION_GATE_PREPAINT_SCRIPT}
        </Script>
        <MotionProvider>
          <UniverseProvider>
            <PageTransitionProvider>
              <CosmicLaserCursor />
              <CosmicBackdrop />
              <CosmicParticles />
              <MissionGateProvider gateOverlay={<MissionLaunchGate />}>
                <CinematicIntro />
                <HiddenCelestialAnomalies />
                <SkipToContent />
                <Navbar />
                <main id="main-content" className="relative z-10 flex-1">
                  <PageTransition>{children}</PageTransition>
                </main>
                <Footer />
              </MissionGateProvider>
            </PageTransitionProvider>
          </UniverseProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
