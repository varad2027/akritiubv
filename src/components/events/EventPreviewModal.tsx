"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  Clock,
  ExternalLink,
  FileText,
  Info,
  MapPin,
  Tag,
  Users,
  X,
} from "lucide-react";
import { EventMotif } from "@/components/events/EventMotif";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import {
  hasAnyEventDetails,
  hasConfirmedScheduleOrVenue,
} from "@/data/events";
import { COSMIC_EASE } from "@/lib/motion";
import { lockDocumentScroll } from "@/lib/scrollLock";
import type { FestivalEvent } from "@/types/event";

interface EventPreviewModalProps {
  event: FestivalEvent | null;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const subscribeNoop = () => () => {};
const getTrueSnapshot = () => true;
const getFalseSnapshot = () => false;

/**
 * Accessible animated event preview modal (bottom-sheet on mobile, dialog on desktop).
 * Rendered via document.body portal so ancestor transforms never clip or shift fixed positioning.
 */
export function EventPreviewModal({ event, onClose }: EventPreviewModalProps) {
  const isMounted = useSyncExternalStore(
    subscribeNoop,
    getTrueSnapshot,
    getFalseSnapshot,
  );
  const shouldReduceMotion = useReducedMotion();
  const { recordEventExplored, prefetchEventSlug } = useUniverse();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const unlockScrollRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (event) {
      recordEventExplored(event.id);
      prefetchEventSlug(event.slug);
    }
  }, [event, recordEventExplored, prefetchEventSlug]);

  useEffect(() => {
    if (!event) return;

    const unlockScroll = lockDocumentScroll();
    unlockScrollRef.current = unlockScroll;

    const focusTimer = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      unlockScroll();
      unlockScrollRef.current = null;
    };
  }, [event, onClose]);

  const primary = event?.constellationPosition.accentColor ?? "#38BDF8";
  const secondary = event?.visualIdentity.secondaryColor ?? "#7C3AED";
  const hasScheduleOrVenue = Boolean(
    event && hasConfirmedScheduleOrVenue(event),
  );
  const hasAnyOfficialDetails = Boolean(event && hasAnyEventDetails(event));
  const teamSizeLabel = event?.teamSize
    ? event.teamSize.label ??
      (event.teamSize.min === event.teamSize.max
        ? `${event.teamSize.min} ${event.teamSize.min === 1 ? "Participant" : "Participants"}`
        : `${event.teamSize.min}–${event.teamSize.max} Participants`)
    : null;

  if (!isMounted) return null;

  return createPortal(
    <AnimatePresence>
      {event && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-preview-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.05 : 0.2 }}
            onClick={onClose}
            className="fixed inset-0 touch-none overscroll-contain bg-[#03050B]/84 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Modal / Mobile Bottom-Sheet Container */}
          <motion.div
            ref={dialogRef}
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, y: 28, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 20, scale: 0.98 }
            }
            transition={{
              duration: shouldReduceMotion ? 0.05 : 0.26,
              ease: COSMIC_EASE,
            }}
            className="relative z-10 flex max-h-[90svh] w-full flex-col overflow-hidden rounded-t-2xl border border-[var(--border-subtle)] bg-[#080D1B] shadow-2xl sm:max-w-xl sm:rounded-2xl"
            style={{
              borderColor: `${primary}4D`,
              boxShadow: `0 24px 64px -20px ${primary}44`,
            }}
          >
            {/* Top Spectral Line */}
            <div
              className="h-[2px] w-full shrink-0"
              style={{
                background: `linear-gradient(90deg, ${primary}, ${secondary}, transparent)`,
              }}
              aria-hidden="true"
            />

            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6 sm:py-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: primary,
                      boxShadow: `0 0 10px ${primary}`,
                    }}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                    {event.code} {"//"} AKRITI 4.0 Discovery
                  </span>
                </div>
                <h2
                  id="event-preview-title"
                  className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl"
                >
                  {event.name}
                </h2>
                {event.category && (
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-primary)]"
                    style={{
                      borderColor: `${primary}55`,
                      backgroundColor: `${primary}16`,
                    }}
                  >
                    <Tag className="h-2.5 w-2.5" aria-hidden="true" />
                    {event.category}
                  </span>
                )}
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label={`Close ${event.name} preview`}
                className="focus-ring-nebula inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[#05070E]/70 text-[var(--text-secondary)] transition-colors hover:border-white/30 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div
              data-modal-scroll="true"
              className="flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6"
            >
              {/* Individual Portal Visual Motif Banner */}
              <div
                className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-[#05070E]/90"
                style={{
                  backgroundImage: `radial-gradient(circle at 50% 50%, ${primary}28 0%, ${secondary}16 46%, transparent 78%)`,
                }}
              >
                <span
                  aria-hidden="true"
                  className="animate-orbital-spin pointer-events-none absolute h-28 w-28 rounded-full border border-dashed opacity-45 motion-reduce:hidden"
                  style={{ borderColor: `${primary}66` }}
                />
                <span
                  aria-hidden="true"
                  className="animate-orbital-spin-reverse pointer-events-none absolute h-20 w-20 rounded-full border border-dotted opacity-40 motion-reduce:hidden"
                  style={{ borderColor: `${secondary}66` }}
                />
                <EventMotif
                  motif={event.visualIdentity.motif}
                  primaryColor={primary}
                  secondaryColor={secondary}
                  className="relative z-10 h-24 w-36"
                />
              </div>

              {/* Official Description & Summary Specs (only when supplied) */}
              {(event.tagline || event.description || teamSizeLabel || event.eligibility) && (
                <div className="space-y-2.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                    Overview
                  </p>
                  {event.tagline && (
                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {event.tagline}
                    </p>
                  )}
                  {event.description && (
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {event.description}
                    </p>
                  )}
                  {(teamSizeLabel || event.eligibility) && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {teamSizeLabel && (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[#05070E]/65 px-2.5 py-1 font-mono text-[11px] text-[var(--text-primary)]">
                          <Users className="h-3 w-3 text-[var(--accent-blue)]" aria-hidden="true" />
                          {teamSizeLabel}
                        </span>
                      )}
                      {event.eligibility && (
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[#05070E]/65 px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]">
                          {event.eligibility}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Confirmed Date/Time/Venue (only when confirmed) */}
              {hasScheduleOrVenue && (
                <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {event.date && (
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3">
                      <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        <CalendarClock className="h-3 w-3 text-[var(--accent-blue)]" aria-hidden="true" />
                        Date
                      </dt>
                      <dd className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                        {event.date}
                      </dd>
                    </div>
                  )}
                  {event.time && (
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3">
                      <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        <Clock className="h-3 w-3 text-[var(--accent-blue)]" aria-hidden="true" />
                        Time
                      </dt>
                      <dd className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                        {event.time}
                      </dd>
                    </div>
                  )}
                  {event.venue && (
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3">
                      <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        <MapPin className="h-3 w-3 text-[var(--accent-orange)]" aria-hidden="true" />
                        Venue
                      </dt>
                      <dd className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                        {event.venue}
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              {/* Official Rules (only when supplied) */}
              {event.rules && event.rules.length > 0 && (
                <div className="space-y-2">
                  <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                    <FileText className="h-3 w-3" aria-hidden="true" />
                    Rules
                  </p>
                  <ul className="space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5 text-xs text-[var(--text-secondary)]">
                    {event.rules.map((rule, idx) => (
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

              {/* Honest Official Details Pending State */}
              {!hasAnyOfficialDetails && (
                <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[#05070E]/55 p-4">
                  <div className="flex items-start gap-3">
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-blue)]"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-primary)]">
                        Official Details Pending
                      </p>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {event.name} is an officially confirmed event of AKRITI 4.0 at
                        ICT MARJ. Further specifications will be published once
                        finalized.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="flex flex-col-reverse gap-2.5 border-t border-[var(--border-subtle)] bg-[#060A15] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <button
                type="button"
                onClick={onClose}
                className="focus-ring-nebula inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-white/25 hover:text-white"
              >
                Close
              </button>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                {event.registrationStatus === "open" && event.registrationUrl && (
                  <a
                    href={event.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring-nebula inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[var(--accent-orange)] px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                  >
                    <span>Register</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}

                <Link
                  href={`/events/${event.slug}`}
                  data-warp-accent={primary}
                  onClick={() => {
                    unlockScrollRef.current?.();
                    if (!shouldReduceMotion && dialogRef.current) {
                      dialogRef.current.style.transition =
                        "opacity 220ms cubic-bezier(0.22, 1, 0.36, 1), transform 220ms cubic-bezier(0.22, 1, 0.36, 1)";
                      dialogRef.current.style.opacity = "0.08";
                      dialogRef.current.style.transform = "scale(0.9)";
                    }
                  }}
                  className="focus-ring-nebula akriti-warp-source inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[var(--accent-purple)] via-[var(--accent-violet)] to-[var(--accent-blue)] px-5 py-2 text-sm font-semibold text-white transition-all hover:brightness-110"
                >
                  <span>Explore Full Details</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
