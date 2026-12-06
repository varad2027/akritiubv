"use client";

import { useCallback, useRef, useState } from "react";
import { EventPreviewModal } from "@/components/events/EventPreviewModal";
import { ConstellationExplorer } from "@/components/sections/ConstellationExplorer";
import { EventDiscoverySection } from "@/components/sections/EventDiscoverySection";
import { MissionControlSection } from "@/components/sections/MissionControlSection";
import { CONFIRMED_EVENTS } from "@/data/events";
import type { FestivalEvent } from "@/types/event";

/**
 * Coordinates Phase 2 (Constellation Explorer), Phase 3 (Event Discovery),
 * and Phase 4 (Mission Control) with one shared Event Preview Modal and
 * keyboard focus restoration.
 */
export function HybridDiscoveryCoordinator() {
  const [previewEvent, setPreviewEvent] = useState<FestivalEvent | null>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const handleOpenPreview = useCallback(
    (event: FestivalEvent, triggerEl: HTMLElement | null) => {
      returnFocusRef.current = triggerEl;
      setPreviewEvent(event);
    },
    [],
  );

  const handleClosePreview = useCallback(() => {
    setPreviewEvent(null);
    const trigger = returnFocusRef.current;
    if (trigger && trigger.isConnected) {
      window.requestAnimationFrame(() => {
        trigger.focus();
      });
    }
  }, []);

  return (
    <>
      <ConstellationExplorer onOpenPreview={handleOpenPreview} />
      <EventDiscoverySection
        events={CONFIRMED_EVENTS}
        onOpenPreview={handleOpenPreview}
      />
      <MissionControlSection onOpenPreview={handleOpenPreview} />
      <EventPreviewModal event={previewEvent} onClose={handleClosePreview} />
    </>
  );
}
