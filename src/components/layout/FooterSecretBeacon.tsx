"use client";

import { useState } from "react";
import { useUniverse } from "@/components/cosmic/UniverseContext";

/**
 * Interactive footer stellar beacon Easter egg: clicking the pulsing core dot
 * triggers a warm supernova horizon ripple and displays a subtle cosmic transmission tag.
 */
export function FooterSecretBeacon() {
  const { emitCosmicPulse, recordSecretDiscovery } = useUniverse();
  const [activated, setActivated] = useState(false);

  const handleActivate = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setActivated((prev) => !prev);
    emitCosmicPulse({
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#F97316",
      kind: "flare",
    });
    recordSecretDiscovery(
      "horizon-apex-beacon",
      "Horizon Apex Illuminated",
      "Footer core beacon resonated across NEBULA GENESIS.",
      "#F97316",
    );
  };

  return (
    <button
      type="button"
      onClick={handleActivate}
      aria-pressed={activated}
      aria-label="AKRITI 4.0 stellar beacon"
      title={activated ? "Signal Resonating" : "Touch Stellar Core"}
      className="focus-ring-nebula group -ml-3 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform active:scale-95"
    >
      <span
        className={
          activated
            ? "h-3 w-3 rounded-full bg-[var(--accent-orange)] shadow-[0_0_16px_var(--accent-orange)] transition-transform duration-200 group-hover:scale-125"
            : "h-2.5 w-2.5 rounded-full bg-[var(--accent-orange)] shadow-[0_0_10px_var(--accent-orange)] transition-transform duration-200 group-hover:scale-125 motion-safe:animate-pulse"
        }
        aria-hidden="true"
      />
    </button>
  );
}
