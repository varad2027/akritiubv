"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { RotateCcw, Search, Sparkles, X } from "lucide-react";
import { EventCard } from "@/components/events/EventCard";
import { Reveal } from "@/components/motion/CosmicReveal";
import { COSMIC_EASE } from "@/lib/motion";
import type { FestivalEvent } from "@/types/event";

interface EventDiscoverySectionProps {
  events: readonly FestivalEvent[];
  onOpenPreview: (event: FestivalEvent, triggerEl: HTMLElement | null) => void;
}

/**
 * Phase 3 Homepage Event Discovery Section ("EXPLORE THE DISCOVERIES").
 * Provides live accessible event-name search across the 8 confirmed events,
 * smooth animated filter transitions, and opens EventPreviewModal.
 */
export function EventDiscoverySection({
  events,
  onOpenPreview,
}: EventDiscoverySectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredEvents = useMemo(() => {
    if (!normalizedQuery) return events;
    return events.filter(
      (evt) =>
        evt.name.toLowerCase().includes(normalizedQuery) ||
        evt.code.toLowerCase().includes(normalizedQuery),
    );
  }, [events, normalizedQuery]);

  const handleClearSearch = () => {
    setQuery("");
    inputRef.current?.focus();
  };

  return (
    <section
      id="events"
      aria-labelledby="events-discovery-heading"
      className="section-anchor relative z-10 border-b border-[var(--border-subtle)] bg-[#05070E]/24 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal>
          <div className="mb-8 flex flex-col justify-between gap-6 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-blue)]">
                <Sparkles
                  className="h-3.5 w-3.5 text-[var(--accent-orange)]"
                  aria-hidden="true"
                />
                <span>Sector 03 {"//"} Event Discovery</span>
              </div>
              <h2
                id="events-discovery-heading"
                className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
              >
                Explore the{" "}
                <span className="text-gradient-nebula">Discoveries</span>
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Eight discoveries. One universe of possibilities. Search by event
                name or open any discovery to preview its details and dedicated page.
              </p>
            </div>

            {/* Live Search Input */}
            <div className="w-full lg:max-w-sm">
              <label htmlFor="event-search-input" className="sr-only">
                Search AKRITI 4.0 events by name
              </label>
              <div className="relative flex items-center">
                <Search
                  className="pointer-events-none absolute left-3.5 h-4 w-4 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  id="event-search-input"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search the eight events..."
                  autoComplete="off"
                  className="focus-ring-nebula min-h-11 w-full rounded-lg border border-[var(--border-subtle)] bg-[#0A0F1F]/85 py-2.5 pl-10 pr-11 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--accent-blue)]/70"
                />
                {query && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    aria-label="Clear event search"
                    className="focus-ring-nebula absolute right-1.5 inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-white/[0.06] hover:text-white"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <p
                aria-live="polite"
                className="mt-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]"
              >
                Showing {filteredEvents.length} of {events.length} discoveries
              </p>
            </div>
          </div>
        </Reveal>

        {/* Responsive Event Grid or Animated Empty Search State */}
        {filteredEvents.length > 0 ? (
          <motion.div
            layout={!shouldReduceMotion}
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            <AnimatePresence mode="popLayout">
              {filteredEvents.map((event) => (
                <motion.div
                  key={event.id}
                  layout={!shouldReduceMotion}
                  initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.24, ease: COSMIC_EASE }}
                >
                  <EventCard event={event} onOpenPreview={onOpenPreview} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            role="status"
            aria-live="polite"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: COSMIC_EASE }}
            className="nebula-surface flex flex-col items-center justify-center rounded-2xl px-6 py-14 text-center"
          >
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[var(--accent-orange)]/40 bg-[#05070E]/75">
              <Search
                className="h-5 w-5 text-[var(--accent-orange)]"
                aria-hidden="true"
              />
            </div>
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-orange)]">
              0 Discoveries Matched
            </p>
            <h3 className="mt-2 font-display text-xl font-semibold text-[var(--text-primary)]">
              No event matches &ldquo;{query.trim()}&rdquo;
            </h3>
            <p className="mt-2 max-w-md text-sm text-[var(--text-secondary)]">
              Try searching for one of the eight confirmed AKRITI 4.0 events, or
              reset the search filter to view all discoveries.
            </p>
            <button
              type="button"
              onClick={handleClearSearch}
              className="focus-ring-nebula mt-6 inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--accent-blue)]/50 bg-[var(--accent-blue)]/15 px-4 py-2 font-mono text-xs uppercase tracking-wider text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-blue)]/25"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Search</span>
            </button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
