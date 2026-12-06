import type { Metadata } from "next";
import { DestinationHeader } from "@/components/layout/DestinationHeader";
import { DestinationPager } from "@/components/layout/DestinationPager";
import { ContactSection } from "@/components/sections/ContactSection";
import { SITE_INFO } from "@/lib/navigation";

export const metadata: Metadata = {
  title: "Contact",
  alternates: {
    canonical: "/contact",
  },
  description: `Establish connection with the ${SITE_INFO.name} (${SITE_INFO.institution}) organizing desk through the Subspace Comms Terminal.`,
};

export default function ContactPage() {
  return (
    <>
      <DestinationHeader
        sectorCode="SECTOR 05 // COMMUNICATION BEACON"
        titlePrefix="Communication"
        titleAccent="Terminal"
        subtitle="Acquire the subspace carrier relay to inspect verified ICT MARJ festival status and official communication updates."
        currentLabel="Contact"
        accentColor="#F97316"
        subSectors={[{ id: "contact", label: "Comms Terminal" }]}
      />
      <ContactSection />
      <DestinationPager currentId="contact" />
    </>
  );
}
