import { BASE_EVENTS } from "@/data/events-base";
import type { BaseFestivalEvent, FestivalEvent } from "@/types/event";
import type {
  FestivalScheduleConfig,
  ResolvedMissionEntry,
  ScheduleEntry,
} from "@/types/schedule";

/**
 * Single canonical source for official festival schedule, dates, time slots, and venues.
 * Event date/time/venue fields throughout the site resolve automatically from this table.
 */
export const FESTIVAL_SCHEDULE: FestivalScheduleConfig = {
  publishState: "unpublished",
  noticeTitle: "Official Schedule Coming Soon",
  noticeMessage:
    "Official dates, timings, venues, and running order for AKRITI 4.0 at ICT MARJ have not been released yet. Until finalized, the eight confirmed events are presented below as an illustrative discovery sequence.",
  days: [],
  entries: BASE_EVENTS.map((event, index) => ({
    id: `mission-${event.id}`,
    eventId: event.id,
    sequenceOrder: index + 1,
    dayId: null,
    dayLabel: null,
    dateLabel: null,
    timeSlot: null,
    venue: null,
    scheduleStatus: "pending",
  })),
};

export function getScheduleEntryForEvent(
  eventId: string,
  schedule: FestivalScheduleConfig = FESTIVAL_SCHEDULE,
): ScheduleEntry | undefined {
  return schedule.entries.find((entry) => entry.eventId === eventId);
}

/**
 * Combines intrinsic event copy with its canonical schedule slot so event
 * pages, modals, constellation panels, and timeline nodes always stay synchronized.
 */
export function resolveEventWithSchedule(
  baseEvent: BaseFestivalEvent,
  schedule: FestivalScheduleConfig = FESTIVAL_SCHEDULE,
): FestivalEvent {
  const entry = getScheduleEntryForEvent(baseEvent.id, schedule);
  const day =
    entry?.dayId && schedule.days.length > 0
      ? schedule.days.find((d) => d.id === entry.dayId)
      : undefined;

  const isEntryConfirmed =
    schedule.publishState !== "unpublished" &&
    entry?.scheduleStatus === "confirmed";

  return {
    ...baseEvent,
    date: isEntryConfirmed ? (entry?.dateLabel ?? day?.dateLabel ?? null) : null,
    time: isEntryConfirmed ? (entry?.timeSlot ?? null) : null,
    venue: isEntryConfirmed ? (entry?.venue ?? null) : null,
    dayLabel: isEntryConfirmed ? (entry?.dayLabel ?? day?.label ?? null) : null,
    scheduleStatus: isEntryConfirmed ? "confirmed" : "pending",
  };
}

/**
 * Joins schedule entries against resolved event records ordered by sequenceOrder.
 */
export function resolveMissionControlEntries(
  schedule: FestivalScheduleConfig = FESTIVAL_SCHEDULE,
  events?: readonly FestivalEvent[],
  activeDayId?: string | null,
): readonly ResolvedMissionEntry[] {
  const resolvedSource =
    events ?? BASE_EVENTS.map((base) => resolveEventWithSchedule(base, schedule));
  const eventMap = new Map(resolvedSource.map((evt) => [evt.id, evt]));

  return schedule.entries
    .filter((entry) => {
      if (!activeDayId || schedule.publishState === "unpublished") return true;
      return entry.dayId === activeDayId;
    })
    .map((entry) => {
      const event = eventMap.get(entry.eventId);
      if (!event) return null;
      return { entry, event };
    })
    .filter((item): item is ResolvedMissionEntry => item !== null)
    .sort((a, b) => a.entry.sequenceOrder - b.entry.sequenceOrder);
}
