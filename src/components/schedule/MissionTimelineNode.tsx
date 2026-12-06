"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  Clock,
  Eye,
  MapPin,
} from "lucide-react";
import { EventMotif } from "@/components/events/EventMotif";
import { useRevealVisibility } from "@/components/motion/CosmicReveal";
import { COSMIC_EASE, TIMELINE_CONNECTOR_TRANSITION } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { FestivalEvent } from "@/types/event";
import type { ResolvedMissionEntry } from "@/types/schedule";

interface MissionTimelineNodeProps {
  item: ResolvedMissionEntry;
  index: number;
  isSelected: boolean;
  isHovered: boolean;
  isSpineVisible: boolean;
  onSelectNode: (
    event: FestivalEvent,
    entryId: string,
    triggerEl: HTMLElement | null,
  ) => void;
  onHoverNode: (entryId: string | null) => void;
  onStepNode: (index: number, direction: -1 | 1) => void;
  registerNodeRef: (index: number, el: HTMLButtonElement | null) => void;
}

/**
 * Renders a single Mission Control timeline entry in both the desktop
 * alternating central-spine composition and the mobile vertical left-rail layout.
 */
export function MissionTimelineNode({
  item,
  index,
  isSelected,
  isHovered,
  isSpineVisible,
  onSelectNode,
  onHoverNode,
  onStepNode,
  registerNodeRef,
}: MissionTimelineNodeProps) {
  const nodeRef = useRef<HTMLLIElement | null>(null);
  const { shouldReduceMotion, isVisible } = useRevealVisibility(nodeRef, true);

  const { entry, event } = item;
  const primary = event.constellationPosition.accentColor;
  const secondary = event.visualIdentity.secondaryColor;
  const isLeft = index % 2 === 0;
  const isEmphasized = isSelected || isHovered;
  const isConfirmed = entry.scheduleStatus === "confirmed";
  const seqLabel = String(entry.sequenceOrder).padStart(2, "0");

  const handleNodeKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      onStepNode(index, 1);
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      onStepNode(index, -1);
    }
  };

  const cardBody = () => (
    <article
      className={cn(
        "nebula-surface relative overflow-hidden rounded-2xl p-4 transition-colors duration-200 sm:p-5",
        isEmphasized
          ? "border-white/30 bg-[#0D1428]/92"
          : "hover:border-white/25 hover:bg-[#0C1224]/88",
      )}
      style={
        isEmphasized
          ? {
              borderColor: `${primary}66`,
              boxShadow: `0 14px 36px -18px ${primary}66`,
            }
          : undefined
      }
    >
      {/* Top Accent Hairline */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] transition-opacity duration-200"
        style={{
          opacity: isEmphasized ? 1 : 0.65,
          background: `linear-gradient(90deg, ${primary}, ${secondary}, transparent)`,
        }}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{
                backgroundColor: primary,
                boxShadow: `0 0 10px ${primary}`,
              }}
              aria-hidden="true"
            />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-secondary)]">
              {event.code} {"//"}{" "}
              {isConfirmed && entry.dayLabel
                ? entry.dayLabel
                : `Illustrative Seq ${seqLabel}`}
            </span>
          </div>

          <h3 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
            {event.name}
          </h3>
        </div>

        {/* Mini Bespoke Visual Motif */}
        <div
          className="hidden h-12 w-16 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-[#05070E]/85 sm:flex"
          style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, ${primary}1F 0%, transparent 75%)`,
          }}
          aria-hidden="true"
        >
          <EventMotif
            motif={event.visualIdentity.motif}
            primaryColor={primary}
            secondaryColor={secondary}
            className="h-9 w-12"
          />
        </div>
      </div>

      {/* Schedule Metadata (Confirmed vs Pending — Zero Fabricated Data) */}
      {isConfirmed ? (
        <dl className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {(entry.dateLabel || entry.timeSlot) && (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 px-3 py-2">
              <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                <Clock className="h-3 w-3 text-[var(--accent-blue)]" aria-hidden="true" />
                Timing
              </dt>
              <dd className="mt-0.5 font-mono text-xs text-[var(--text-primary)]">
                {[entry.dateLabel, entry.timeSlot].filter(Boolean).join(" · ")}
              </dd>
            </div>
          )}

          {entry.venue && (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 px-3 py-2">
              <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                <MapPin className="h-3 w-3 text-[var(--accent-orange)]" aria-hidden="true" />
                Venue
              </dt>
              <dd className="mt-0.5 text-xs text-[var(--text-primary)]">
                {entry.venue}
              </dd>
            </div>
          )}
        </dl>
      ) : (
        <div className="mt-3.5 inline-flex items-center gap-2 rounded-md border border-dashed border-[var(--border-subtle)] bg-[#05070E]/55 px-3 py-1.5">
          <CalendarClock
            className="h-3.5 w-3.5 shrink-0 text-[var(--accent-blue)]"
            aria-hidden="true"
          />
          <span className="font-mono text-[11px] text-[var(--text-secondary)]">
            Date, Time &amp; Venue Pending
          </span>
        </div>
      )}

      {/* Actions */}
      <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-[var(--border-subtle)] pt-3.5">
        <button
          type="button"
          onClick={(e) => onSelectNode(event, entry.id, e.currentTarget)}
          aria-haspopup="dialog"
          className="focus-ring-nebula inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-[var(--border-nebula)]/65 bg-[var(--accent-purple)]/15 px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-purple)]/25"
        >
          <Eye className="h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />
          <span>Preview</span>
        </button>

        <Link
          href={`/events/${event.slug}`}
          data-warp-accent={primary}
          className="focus-ring-nebula akriti-warp-source inline-flex min-h-11 items-center justify-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[#05070E]/75 px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-white/25 hover:text-white"
        >
          <span>Full Details</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );

  const starNodeButton = (isMobileLayout: boolean) => (
    <button
      ref={isMobileLayout ? undefined : (el) => registerNodeRef(index, el)}
      type="button"
      onClick={(e) => onSelectNode(event, entry.id, e.currentTarget)}
      onMouseEnter={() => onHoverNode(entry.id)}
      onMouseLeave={() => onHoverNode(null)}
      onFocus={() => onHoverNode(entry.id)}
      onBlur={() => onHoverNode(null)}
      onKeyDown={handleNodeKeyDown}
      aria-pressed={isSelected}
      aria-haspopup="dialog"
      aria-label={`Timeline node ${seqLabel}: ${event.name} — preview discovery`}
      className="focus-ring-nebula group relative z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[#070B16] transition-transform duration-200 hover:scale-110"
      style={
        isEmphasized
          ? {
              borderColor: primary,
              boxShadow: `0 0 22px ${primary}88`,
            }
          : {
              borderColor: `${primary}66`,
            }
      }
    >
      <span
        className="pointer-events-none absolute inset-1 rounded-full border border-dashed opacity-35 transition-all duration-300 group-hover:scale-110 group-hover:opacity-85 motion-reduce:hidden"
        style={{
          borderColor: primary,
        }}
        aria-hidden="true"
      />
      <span
        className="h-3 w-3 rounded-full transition-transform duration-200 group-hover:scale-125"
        style={{
          backgroundColor: isEmphasized ? "#FFFFFF" : primary,
          boxShadow: `0 0 12px ${primary}`,
        }}
        aria-hidden="true"
      />
    </button>
  );

  return (
    <motion.li
      ref={nodeRef}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      transition={{
        duration: 0.42,
        delay: shouldReduceMotion || !isVisible ? 0 : Math.min(index * 0.04, 0.2),
        ease: COSMIC_EASE,
      }}
      onMouseEnter={() => onHoverNode(entry.id)}
      onMouseLeave={() => onHoverNode(null)}
      className="relative"
    >
      {/* Desktop Alternating Central-Spine Composition */}
      <div className="hidden lg:grid lg:grid-cols-[1fr_88px_1fr] lg:items-center">
        {/* Left Slot */}
        <div className={cn("pr-2", isLeft ? "order-1" : "order-1 text-right")}>
          {isLeft ? (
            cardBody()
          ) : (
            <div className="inline-flex flex-col items-end space-y-1 px-3">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-primary)]">
                {isConfirmed && entry.timeSlot
                  ? entry.timeSlot
                  : `Sequence ${seqLabel}`}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                {isConfirmed && entry.dayLabel
                  ? entry.dayLabel
                  : "Schedule Pending"}
              </span>
            </div>
          )}
        </div>

        {/* Center Spine Node & SVG Filament */}
        <div className="order-2 relative flex h-full items-center justify-center">
          {/* SVG Horizontal Connector Filament */}
          <svg
            viewBox="0 0 88 24"
            className="pointer-events-none absolute inset-x-0 top-1/2 h-6 w-full -translate-y-1/2"
            aria-hidden="true"
          >
            <motion.line
              x1={isLeft ? 44 : 44}
              y1="12"
              x2={isLeft ? 2 : 86}
              y2="12"
              stroke={isEmphasized ? primary : "rgba(148,163,184,0.35)"}
              strokeWidth={isEmphasized ? 1.9 : 1.1}
              initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0 }}
              animate={
                isVisible || isSpineVisible
                  ? { pathLength: 1, opacity: isEmphasized ? 1 : 0.78 }
                  : { pathLength: 0, opacity: 0 }
              }
              transition={TIMELINE_CONNECTOR_TRANSITION}
            />
            {isEmphasized && (
              <line
                x1={44}
                y1="12"
                x2={isLeft ? 2 : 86}
                y2="12"
                stroke="#FFFFFF"
                strokeOpacity="0.8"
                strokeWidth={1.4}
                strokeDasharray="6 18"
                className="animate-filament-flow motion-reduce:hidden"
              />
            )}
          </svg>

          {starNodeButton(false)}
        </div>

        {/* Right Slot */}
        <div className={cn("pl-2", !isLeft ? "order-3" : "order-3 text-left")}>
          {!isLeft ? (
            cardBody()
          ) : (
            <div className="inline-flex flex-col items-start space-y-1 px-3">
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-[var(--text-primary)]">
                {isConfirmed && entry.timeSlot
                  ? entry.timeSlot
                  : `Sequence ${seqLabel}`}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                {isConfirmed && entry.dayLabel
                  ? entry.dayLabel
                  : "Schedule Pending"}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Dedicated Tablet & Mobile Vertical Left-Rail Composition */}
      <div className="grid grid-cols-[48px_1fr] items-start gap-2.5 sm:grid-cols-[64px_1fr] sm:gap-4 lg:hidden">
        <div className="relative flex justify-center pt-3">
          {/* Short Horizontal Connector from Rail to Card */}
          <svg
            viewBox="0 0 36 16"
            className="pointer-events-none absolute left-6 top-7 h-4 w-7 sm:left-8 sm:w-9"
            aria-hidden="true"
          >
            <line
              x1="0"
              y1="8"
              x2="36"
              y2="8"
              stroke={isEmphasized ? primary : "rgba(148,163,184,0.35)"}
              strokeWidth={isEmphasized ? 1.8 : 1}
            />
          </svg>
          {starNodeButton(true)}
        </div>

        <div className="min-w-0">{cardBody()}</div>
      </div>
    </motion.li>
  );
}
