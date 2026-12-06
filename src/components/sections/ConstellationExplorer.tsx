"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { RotateCcw, Sparkles } from "lucide-react";
import {
  CENTRAL_STAR,
  CONFIRMED_EVENTS,
  CONSTELLATION_CONNECTIONS,
} from "@/data/events";
import { ConstellationCanvas } from "@/components/constellation/ConstellationCanvas";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { EventInfoPanel } from "@/components/constellation/EventInfoPanel";
import { Reveal } from "@/components/motion/CosmicReveal";
import { cn } from "@/lib/utils";
import type { FestivalEvent } from "@/types/event";

interface ConstellationExplorerProps {
  onOpenPreview?: (event: FestivalEvent, triggerEl: HTMLElement | null) => void;
}

/**
 * Signature Phase 2 Constellation Explorer for the 8 confirmed AKRITI 4.0 events.
 * Triggers a single progressive viewport formation sequence and connects directly
 * to the Phase 3 Event Discovery grid, preview modal, and dedicated event routes.
 */
export function ConstellationExplorer({
  onOpenPreview,
}: ConstellationExplorerProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const { triggerSectionCue } = usePageTransition();
  const {
    exploredEventIds,
    discoveredSecrets,
    recordEventExplored,
    recordSecretDiscovery,
    emitCosmicPulse,
  } = useUniverse();
  const isInView = useInView(sectionRef, { once: true, amount: 0.08 });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [formationReady, setFormationReady] = useState(false);

  const hasTriadDiscovery = discoveredSecrets.includes("constellation-triad");
  const hasMasteryDiscovery = discoveredSecrets.includes("constellation-mastery");

  useEffect(() => {
    if (shouldReduceMotion) {
      const frame = window.requestAnimationFrame(() => setFormationReady(true));
      return () => window.cancelAnimationFrame(frame);
    }

    if (!isInView || formationReady) return;

    const timer = window.setTimeout(() => {
      setFormationReady(true);
    }, 1600);

    return () => window.clearTimeout(timer);
  }, [isInView, shouldReduceMotion, formationReady]);

  const shouldAnimateFormation = Boolean(isInView || formationReady);
  const isInteractive = formationReady;

  const selectedEvent =
    CONFIRMED_EVENTS.find((event) => event.id === selectedId) ?? null;

  const handleSelect = (id: string) => {
    const isDeselect = selectedId === id;
    setSelectedId(isDeselect ? null : id);

    if (!isDeselect) {
      recordEventExplored(id);
      const evt = CONFIRMED_EVENTS.find((e) => e.id === id);
      emitCosmicPulse({
        originX: 0.36,
        originY: 0.48,
        accentColor: evt?.constellationPosition.accentColor ?? "#38BDF8",
        kind: "burst",
      });
    }
  };

  const handleCoreResonance = () => {
    setSelectedId(null);
    setHoveredId(null);
    emitCosmicPulse({
      originX: 0.38,
      originY: 0.5,
      accentColor: "#F97316",
      kind: "flare",
    });
    recordSecretDiscovery(
      "central-star-resonance",
      "Core Star Resonance",
      "AKRITI 4.0 central core pulse rippled through the NEBULA GENESIS field.",
      "#F97316",
    );
  };

  const handleReset = () => {
    setSelectedId(null);
    setHoveredId(null);
  };

  const handleScrollToDetails = () => {
    const panel = document.getElementById("constellation-event-panel");
    if (!panel) return;
    panel.scrollIntoView({
      behavior: shouldReduceMotion ? "auto" : "smooth",
      block: "nearest",
    });
  };

  const handleExploreEvents = () => {
    const discoverySection = document.getElementById("events");
    if (!discoverySection) return;
    discoverySection.scrollIntoView({
      behavior: shouldReduceMotion ? "auto" : "smooth",
      block: "start",
    });
    triggerSectionCue("events");
    window.history.replaceState(null, "", "#events");
  };

  return (
    <section
      ref={sectionRef}
      id="constellation"
      aria-labelledby="constellation-heading"
      className="section-anchor relative z-10 border-b border-[var(--border-subtle)] bg-[#05070E]/22 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal>
          <div className="mb-8 flex flex-col justify-between gap-5 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-blue)]">
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent-orange)]" aria-hidden="true" />
                <span>Sector 02 {"//"} Constellation Explorer</span>
              </div>
              <h2
                id="constellation-heading"
                className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
              >
                The AKRITI 4.0{" "}
                <span className="text-gradient-nebula">Constellation</span>
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Orbiting the newborn star of NEBULA GENESIS are the eight confirmed
                events of AKRITI 4.0. Hover a star to trace its filaments or select
                any node to preview its details or open its dedicated page.
              </p>
            </div>

            {/* Constellation Controls */}
            <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0 lg:flex-nowrap">
              <div className="whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[#0A0F1F]/80 px-3.5 py-2.5 font-mono text-xs text-[var(--text-secondary)]">
                {selectedEvent ? (
                  <span>
                    Selected:{" "}
                    <strong className="font-semibold text-[var(--text-primary)]">
                      {selectedEvent.name}
                    </strong>
                  </span>
                ) : isInteractive ? (
                  <span>8 Stars Active {"//"} Select a Node</span>
                ) : (
                  <span>Initializing Constellation...</span>
                )}
              </div>

              <button
                type="button"
                onClick={handleReset}
                disabled={!selectedId && !hoveredId}
                className={cn(
                  "focus-ring-nebula inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-md border px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition-colors",
                  selectedId || hoveredId
                    ? "border-[var(--accent-blue)]/60 bg-[var(--accent-blue)]/15 text-[var(--text-primary)] hover:bg-[var(--accent-blue)]/25"
                    : "border-[var(--border-subtle)] bg-[#0A0F1F]/55 text-[var(--text-secondary)] opacity-70",
                )}
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Constellation</span>
              </button>
            </div>
          </div>
        </Reveal>

        {/* Desktop Side-by-Side / Tablet & Mobile Stacked Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8">
            <ConstellationCanvas
              centralStar={CENTRAL_STAR}
              events={CONFIRMED_EVENTS}
              connections={CONSTELLATION_CONNECTIONS}
              selectedId={selectedId}
              hoveredId={hoveredId}
              exploredIds={exploredEventIds}
              hasTriadDiscovery={hasTriadDiscovery}
              hasMasteryDiscovery={hasMasteryDiscovery}
              shouldAnimateFormation={shouldAnimateFormation}
              isInteractive={isInteractive}
              onSelect={handleSelect}
              onHover={setHoveredId}
              onReset={handleReset}
              onCoreResonance={handleCoreResonance}
              onScrollToDetails={handleScrollToDetails}
              onOpenPreview={onOpenPreview}
            />
          </div>

          <div className="lg:col-span-4">
            <EventInfoPanel
              events={CONFIRMED_EVENTS}
              selectedEvent={selectedEvent}
              onSelectEvent={(id) => setSelectedId(id)}
              onReset={handleReset}
              onOpenPreview={onOpenPreview}
              onExploreEvents={handleExploreEvents}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
