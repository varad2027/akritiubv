"use client";

import { useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  FileText,
  Info,
  MapPin,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { COSMIC_EASE } from "@/lib/motion";
import type { FestivalEvent } from "@/types/event";

interface EventInfoPanelProps {
  events: readonly FestivalEvent[];
  selectedEvent: FestivalEvent | null;
  onSelectEvent: (id: string) => void;
  onReset: () => void;
  onOpenPreview?: (event: FestivalEvent, triggerEl: HTMLElement | null) => void;
  onExploreEvents?: () => void;
}

/**
 * Dedicated astronomical telemetry panel visually linked to the selected star.
 * Connects directly to the Event Preview Modal and dedicated /events/[slug] pages.
 */
export function EventInfoPanel({
  events,
  selectedEvent,
  onSelectEvent,
  onReset,
  onOpenPreview,
  onExploreEvents,
}: EventInfoPanelProps) {
  const shouldReduceMotion = useReducedMotion();
  const previewBtnRef = useRef<HTMLButtonElement | null>(null);

  const selectedIndex = selectedEvent
    ? events.findIndex((evt) => evt.id === selectedEvent.id)
    : -1;

  const handleStep = (direction: -1 | 1) => {
    if (events.length === 0) return;
    if (selectedIndex === -1) {
      onSelectEvent(events[0].id);
      return;
    }
    const nextIndex = (selectedIndex + direction + events.length) % events.length;
    onSelectEvent(events[nextIndex].id);
  };

  const accentColor = selectedEvent?.constellationPosition.accentColor;

  const hasConfirmedScheduleOrVenue = Boolean(
    selectedEvent &&
      (selectedEvent.category ||
        selectedEvent.date ||
        selectedEvent.time ||
        selectedEvent.venue),
  );

  const hasAnyConfirmedDetails = Boolean(
    selectedEvent &&
      (selectedEvent.description ||
        hasConfirmedScheduleOrVenue ||
        (selectedEvent.rules && selectedEvent.rules.length > 0)),
  );

  return (
    <aside
      id="constellation-event-panel"
      aria-label="Selected event information"
      aria-live="polite"
      className="nebula-surface relative flex flex-col overflow-hidden rounded-2xl p-5 transition-colors duration-300 sm:p-6"
      style={
        accentColor
          ? {
              borderColor: `${accentColor}55`,
              boxShadow: `0 0 36px -18px ${accentColor}66`,
            }
          : undefined
      }
    >
      {/* Top Spectral Accent Beam Linked to Selected Star */}
      {accentColor && (
        <motion.div
          key={`beam-${selectedEvent?.id}`}
          initial={shouldReduceMotion ? false : { scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.36, ease: COSMIC_EASE }}
          style={{
            background: `linear-gradient(90deg, ${accentColor}, rgba(168,85,247,0.45), transparent)`,
            transformOrigin: "left",
          }}
          className="absolute inset-x-0 top-0 h-[2px]"
          aria-hidden="true"
        />
      )}

      <AnimatePresence mode="wait">
        {selectedEvent ? (
          <motion.div
            key={selectedEvent.id}
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.26, ease: COSMIC_EASE }}
            className="flex flex-col space-y-5"
          >
            <div className="space-y-5">
              {/* Header */}
              <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <motion.span
                      initial={shouldReduceMotion ? false : { scale: 0.5 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.28, ease: COSMIC_EASE }}
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: selectedEvent.constellationPosition.accentColor,
                        boxShadow: `0 0 12px ${selectedEvent.constellationPosition.accentColor}`,
                      }}
                      aria-hidden="true"
                    />
                    <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                      {selectedEvent.code} {"//"} Confirmed Event
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                    {selectedEvent.name}
                  </h3>
                  {selectedEvent.category && (
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-primary)]"
                      style={{
                        borderColor: `${selectedEvent.constellationPosition.accentColor}55`,
                        backgroundColor: `${selectedEvent.constellationPosition.accentColor}16`,
                      }}
                    >
                      <Tag className="h-2.5 w-2.5" aria-hidden="true" />
                      {selectedEvent.category}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onReset}
                  aria-label="Clear event selection"
                  className="focus-ring-nebula inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[#05070E]/60 text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Official Description (rendered only when supplied) */}
              {selectedEvent.description && (
                <div className="space-y-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                    Overview
                  </p>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {selectedEvent.description}
                  </p>
                </div>
              )}

              {/* Confirmed Specifications (each field rendered only when confirmed) */}
              {hasConfirmedScheduleOrVenue && (
                <div className="space-y-2.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                    Confirmed Schedule &amp; Venue
                  </p>
                  <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {selectedEvent.date && (
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/55 p-3">
                        <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                          <CalendarClock className="h-3 w-3 text-[var(--accent-blue)]" aria-hidden="true" />
                          Date
                        </dt>
                        <dd className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                          {selectedEvent.date}
                        </dd>
                      </div>
                    )}

                    {selectedEvent.time && (
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/55 p-3">
                        <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                          <Clock className="h-3 w-3 text-[var(--accent-blue)]" aria-hidden="true" />
                          Time
                        </dt>
                        <dd className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                          {selectedEvent.time}
                        </dd>
                      </div>
                    )}

                    {selectedEvent.venue && (
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/55 p-3 sm:col-span-2">
                        <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                          <MapPin className="h-3 w-3 text-[var(--accent-orange)]" aria-hidden="true" />
                          Venue
                        </dt>
                        <dd className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                          {selectedEvent.venue}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}

              {/* Official Rules (rendered only when supplied) */}
              {selectedEvent.rules && selectedEvent.rules.length > 0 && (
                <div className="space-y-2">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                    <FileText className="h-3 w-3" aria-hidden="true" />
                    Rules &amp; Format
                  </p>
                  <ul className="space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/55 p-3.5 text-xs text-[var(--text-secondary)]">
                    {selectedEvent.rules.map((rule, idx) => (
                      <li key={idx} className="flex gap-2">
                        <span className="font-mono text-[var(--accent-blue)]">
                          {String(idx + 1).padStart(2, "0")}.
                        </span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Clean Honest Notice When Further Details Are Not Yet Confirmed */}
              {!hasAnyConfirmedDetails && (
                <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[#05070E]/45 p-4">
                  <div className="flex items-start gap-2.5">
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-blue)]"
                      aria-hidden="true"
                    />
                    <div className="space-y-1.5">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-primary)]">
                        Official Details Pending
                      </p>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {selectedEvent.name} is confirmed for AKRITI 4.0. Official
                        description, schedule, venue, and rules will appear here once
                        published by ICT MARJ.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Phase 2 -> Phase 3 Discovery Actions */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {onOpenPreview && (
                  <button
                    ref={previewBtnRef}
                    type="button"
                    onClick={() =>
                      onOpenPreview(selectedEvent, previewBtnRef.current)
                    }
                    className="focus-ring-nebula inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-nebula)]/70 bg-[var(--accent-purple)]/15 px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-purple)]/25"
                  >
                    <Eye className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
                    <span>Open Event Preview</span>
                  </button>
                )}

                <Link
                  href={`/events/${selectedEvent.slug}`}
                  data-warp-accent={selectedEvent.constellationPosition.accentColor}
                  className="focus-ring-nebula akriti-warp-source inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[var(--accent-purple)] via-[var(--accent-violet)] to-[var(--accent-blue)] px-4 py-2.5 text-sm font-semibold text-white transition-all hover:brightness-110"
                >
                  <span>Full Event Page</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Registration Action (shown only if available) & Star Stepping Controls */}
            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
              {selectedEvent.registrationStatus === "open" &&
                selectedEvent.registrationUrl && (
                  <a
                    href={selectedEvent.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring-nebula inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-orange)] px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                  >
                    <span>Register for {selectedEvent.name}</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label="Previous event star"
                  className="focus-ring-nebula inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[#05070E]/60 px-3 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label="Next event star"
                  className="focus-ring-nebula inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[#05070E]/60 px-3 font-mono text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="constellation-overview"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: COSMIC_EASE }}
            className="flex flex-col space-y-5"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--accent-orange)]">
                    Central Star {"//"} AKRITI 4.0
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-[var(--text-primary)]">
                    Constellation Telemetry
                  </h3>
                </div>
                <Sparkles className="h-5 w-5 text-[var(--accent-blue)]" aria-hidden="true" />
              </div>

              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Select any of the eight orbiting event stars on the constellation map—or
                choose an event below—to inspect its confirmed details.
              </p>

              {/* Quick-jump Event Index */}
              <div className="space-y-2 pt-1">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                  Confirmed Events (08)
                </p>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-1">
                  {events.map((evt) => (
                    <button
                      key={evt.id}
                      type="button"
                      onClick={() => onSelectEvent(evt.id)}
                      className="focus-ring-nebula group flex min-h-11 items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/55 px-3 py-2 text-left transition-colors hover:border-[var(--border-nebula)] hover:bg-white/[0.04]"
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className="h-2 w-2 rounded-full transition-transform duration-200 group-hover:scale-125"
                          style={{
                            backgroundColor: evt.constellationPosition.accentColor,
                          }}
                          aria-hidden="true"
                        />
                        <span className="text-xs font-medium text-[var(--text-primary)] sm:text-sm">
                          {evt.name}
                        </span>
                      </span>
                      <span className="font-mono text-[10px] text-[var(--text-muted)] group-hover:text-[var(--accent-blue)]">
                        {evt.code}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
              {onExploreEvents && (
                <a
                  href="#events"
                  onClick={(e) => {
                    e.preventDefault();
                    onExploreEvents();
                  }}
                  className="focus-ring-nebula inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/70 px-4 py-2 font-mono text-xs uppercase tracking-wider text-[var(--text-primary)] transition-colors hover:border-[var(--accent-blue)]/60 hover:text-[var(--accent-blue)]"
                >
                  <span>Explore Events Grid</span>
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              <p className="font-mono text-[11px] leading-relaxed text-[var(--text-muted)]">
                Keyboard tip: Tab to any star and press Enter, or use Arrow keys to step across the constellation.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}
