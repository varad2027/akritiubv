"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { CalendarClock, Radio, Sparkles } from "lucide-react";
import { Reveal } from "@/components/motion/CosmicReveal";
import { MissionTimelineNode } from "@/components/schedule/MissionTimelineNode";
import { CONFIRMED_EVENTS } from "@/data/events";
import { FESTIVAL_CONFIG } from "@/data/festival";
import {
  FESTIVAL_SCHEDULE,
  resolveMissionControlEntries,
} from "@/data/schedule";
import { COSMIC_EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { FestivalEvent } from "@/types/event";

interface MissionControlSectionProps {
  onOpenPreview: (event: FestivalEvent, triggerEl: HTMLElement | null) => void;
}

/**
 * Phase 4 Mission Control Section ("The sequence of discoveries").
 * Supports unpublished, partially published, and published schedule states
 * without fabricating dates, times, or running order.
 */
export function MissionControlSection({
  onOpenPreview,
}: MissionControlSectionProps) {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const nodeButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const shouldReduceMotion = useReducedMotion();
  const isTimelineInView = useInView(timelineRef, { once: true, amount: 0.08 });

  const { scrollYProgress: timelineScrollProgress } = useScroll({
    target: timelineRef,
    offset: ["start 72%", "end 45%"],
  });
  const spineProgressScale = useTransform(
    timelineScrollProgress,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [0.06, 1],
  );
  const spineBeaconY = useTransform(
    timelineScrollProgress,
    [0, 1],
    shouldReduceMotion ? ["0%", "0%"] : ["2%", "96%"],
  );

  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [hoveredEntryId, setHoveredEntryId] = useState<string | null>(null);
  const [activeDayId, setActiveDayId] = useState<string | null>(null);

  const hasDays =
    FESTIVAL_SCHEDULE.publishState !== "unpublished" &&
    FESTIVAL_SCHEDULE.days.length > 0;

  const resolvedEntries = useMemo(
    () =>
      resolveMissionControlEntries(
        FESTIVAL_SCHEDULE,
        CONFIRMED_EVENTS,
        hasDays ? activeDayId : null,
      ),
    [hasDays, activeDayId],
  );

  const handleSelectNode = useCallback(
    (
      event: FestivalEvent,
      entryId: string,
      triggerEl: HTMLElement | null,
    ) => {
      setSelectedEntryId(entryId);
      onOpenPreview(event, triggerEl);
    },
    [onOpenPreview],
  );

  const handleStepNode = useCallback(
    (currentIndex: number, direction: -1 | 1) => {
      if (resolvedEntries.length === 0) return;
      const nextIndex =
        (currentIndex + direction + resolvedEntries.length) %
        resolvedEntries.length;
      nodeButtonRefs.current[nextIndex]?.focus();
    },
    [resolvedEntries.length],
  );

  const registerNodeRef = useCallback(
    (index: number, el: HTMLButtonElement | null) => {
      nodeButtonRefs.current[index] = el;
    },
    [],
  );

  const isSpineVisible = Boolean(isTimelineInView || shouldReduceMotion);

  return (
    <section
      id="schedule"
      aria-labelledby="mission-control-heading"
      className="section-anchor relative z-10 border-b border-[var(--border-subtle)] bg-[#05070E]/22 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <Reveal>
          <div className="mb-10 flex flex-col justify-between gap-6 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-blue)]">
                <Sparkles
                  className="h-3.5 w-3.5 text-[var(--accent-orange)]"
                  aria-hidden="true"
                />
                <span>Sector 04 {"//"} Mission Control</span>
              </div>
              <h2
                id="mission-control-heading"
                className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
              >
                Mission{" "}
                <span className="text-gradient-nebula">Control</span>
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                The sequence of discoveries. Explore how the eight confirmed AKRITI
                4.0 events align across the NEBULA GENESIS trajectory.
              </p>
            </div>

            {/* Active Schedule State Telemetry Pill */}
            <div className="inline-flex items-center gap-2.5 self-start rounded-lg border border-[var(--border-subtle)] bg-[#0A0F1F]/85 px-4 py-2.5 lg:self-auto">
              <Radio
                className="h-4 w-4 text-[var(--accent-orange)]"
                aria-hidden="true"
              />
              <span className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--text-primary)]">
                {FESTIVAL_SCHEDULE.publishState === "unpublished"
                  ? "Status: Schedule Pending"
                  : FESTIVAL_SCHEDULE.publishState === "partial"
                    ? "Status: Partial Schedule"
                    : "Status: Schedule Confirmed"}
              </span>
            </div>
          </div>
        </Reveal>

        {/* Honest Schedule State Notice (Unpublished / Partial / Published) */}
        <Reveal delay={0.05}>
          <div className="nebula-surface mb-10 rounded-2xl p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--accent-orange)]/40 bg-[var(--accent-orange)]/10">
                  <CalendarClock
                    className="h-5 w-5 text-[var(--accent-orange)]"
                    aria-hidden="true"
                  />
                </span>
                <div className="space-y-1">
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                    {FESTIVAL_SCHEDULE.noticeTitle}
                  </h3>
                  <p className="max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
                    {FESTIVAL_SCHEDULE.noticeMessage}
                  </p>
                </div>
              </div>

              {/* Day Selector — rendered ONLY when partial/published schedule days exist */}
              {hasDays && (
                <div
                  role="tablist"
                  aria-label="Filter schedule by day"
                  className="flex flex-wrap gap-2"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeDayId === null}
                    onClick={() => setActiveDayId(null)}
                    className={cn(
                      "focus-ring-nebula min-h-11 rounded-md border px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition-colors",
                      activeDayId === null
                        ? "border-[var(--accent-blue)] bg-[var(--accent-blue)]/15 text-white"
                        : "border-[var(--border-subtle)] bg-[#05070E]/70 text-[var(--text-secondary)] hover:text-white",
                    )}
                  >
                    All Days
                  </button>
                  {FESTIVAL_SCHEDULE.days.map((day) => (
                    <button
                      key={day.id}
                      type="button"
                      role="tab"
                      aria-selected={activeDayId === day.id}
                      onClick={() => setActiveDayId(day.id)}
                      className={cn(
                        "focus-ring-nebula min-h-11 rounded-md border px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition-colors",
                        activeDayId === day.id
                          ? "border-[var(--accent-blue)] bg-[var(--accent-blue)]/15 text-white"
                          : "border-[var(--border-subtle)] bg-[#05070E]/70 text-[var(--text-secondary)] hover:text-white",
                      )}
                    >
                      {day.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {FESTIVAL_CONFIG.milestonesState !== "unpublished" &&
            FESTIVAL_CONFIG.milestones.length > 0 && (
              <div className="nebula-surface mb-10 rounded-2xl p-5 sm:p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--accent-blue)]">
                  Important Dates &amp; Festival Milestones
                </p>
                <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {FESTIVAL_CONFIG.milestones.map((ms) => (
                    <div
                      key={ms.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5"
                    >
                      <dt className="text-sm font-semibold text-[var(--text-primary)]">
                        {ms.label}
                      </dt>
                      <dd className="mt-1 font-mono text-xs text-[var(--accent-orange)]">
                        {[ms.dateLabel ?? "TBA", ms.timeLabel]
                          .filter(Boolean)
                          .join(" · ")}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
        </Reveal>

        {/* Connected Cosmic Timeline */}
        <div ref={timelineRef} className="relative">
          {/* Desktop Central SVG Illuminated Spine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-4 -translate-x-1/2 lg:block"
          >
            <svg
              viewBox="0 0 16 1000"
              preserveAspectRatio="none"
              className="h-full w-full"
            >
              <defs>
                <linearGradient
                  id="mission-spine-gradient-desktop"
                  x1="0%"
                  y1="0%"
                  x2="0%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#A855F7" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#F97316" stopOpacity="0.8" />
                </linearGradient>
              </defs>
              <line
                x1="8"
                y1="0"
                x2="8"
                y2="1000"
                stroke="rgba(148, 163, 184, 0.14)"
                strokeWidth="1.5"
              />
              <motion.line
                x1="8"
                y1="0"
                x2="8"
                y2="1000"
                stroke="url(#mission-spine-gradient-desktop)"
                strokeWidth="2"
                initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={
                  isSpineVisible
                    ? { pathLength: 1, opacity: 1 }
                    : { pathLength: 0, opacity: 0 }
                }
                transition={{ duration: 1.15, ease: COSMIC_EASE }}
              />
              <line
                x1="8"
                y1="0"
                x2="8"
                y2="1000"
                stroke="#E0F2FE"
                strokeOpacity={isSpineVisible ? 0.45 : 0}
                strokeWidth="1.5"
                strokeDasharray="12 52"
                className="animate-filament-flow motion-reduce:hidden"
              />
            </svg>
            {
              /* GPU scroll-linked spine illumination (hidden via CSS in reduced-motion) */
            }
            <motion.span
              style={{ scaleY: spineProgressScale, transformOrigin: "top" }}
              className="pointer-events-none absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 rounded-full bg-gradient-to-b from-[var(--accent-blue)] via-[var(--accent-violet)] to-[var(--accent-orange)] opacity-75 shadow-[0_0_12px_rgba(56,189,248,0.6)] motion-reduce:hidden"
            />
            <motion.span
              style={{ top: spineBeaconY }}
              className="pointer-events-none absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_14px_#38BDF8,0_0_24px_#A855F7] motion-reduce:hidden"
            />
            {/* Spine Top & Bottom Energy Emitter Caps */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent-blue)] shadow-[0_0_12px_var(--accent-blue)] motion-reduce:hidden"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-1/2 h-2 w-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-[var(--accent-orange)] shadow-[0_0_12px_var(--accent-orange)] motion-reduce:hidden"
            />
          </div>

          {/* Tablet & Mobile Vertical Left-Rail SVG Spine */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-4 w-4 sm:left-6 lg:hidden"
          >
            <svg
              viewBox="0 0 16 1000"
              preserveAspectRatio="none"
              className="h-full w-full"
            >
              <defs>
                <linearGradient
                  id="mission-spine-gradient-mobile"
                  x1="0%"
                  y1="0%"
                  x2="0%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#A855F7" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#F97316" stopOpacity="0.8" />
                </linearGradient>
              </defs>
              <line
                x1="8"
                y1="0"
                x2="8"
                y2="1000"
                stroke="rgba(148, 163, 184, 0.16)"
                strokeWidth="1.5"
              />
              <motion.line
                x1="8"
                y1="0"
                x2="8"
                y2="1000"
                stroke="url(#mission-spine-gradient-mobile)"
                strokeWidth="2"
                initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={
                  isSpineVisible
                    ? { pathLength: 1, opacity: 1 }
                    : { pathLength: 0, opacity: 0 }
                }
                transition={{ duration: 0.9, ease: COSMIC_EASE }}
              />
            </svg>
            <motion.span
              style={{ scaleY: spineProgressScale, transformOrigin: "top" }}
              className="pointer-events-none absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 rounded-full bg-gradient-to-b from-[var(--accent-blue)] via-[var(--accent-violet)] to-[var(--accent-orange)] opacity-75 motion-reduce:hidden"
            />
          </div>

          {/* Ordered Sequence List */}
          <ol className="relative space-y-6 md:space-y-10">
            {resolvedEntries.map((item, index) => (
              <MissionTimelineNode
                key={item.entry.id}
                item={item}
                index={index}
                isSelected={selectedEntryId === item.entry.id}
                isHovered={hoveredEntryId === item.entry.id}
                isSpineVisible={isSpineVisible}
                onSelectNode={handleSelectNode}
                onHoverNode={setHoveredEntryId}
                onStepNode={handleStepNode}
                registerNodeRef={registerNodeRef}
              />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
