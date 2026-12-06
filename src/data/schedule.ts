import { CONFIRMED_EVENTS } from "@/data/events";
import type { FestivalEvent } from "@/types/event";
import type {
  FestivalScheduleConfig,
  ResolvedMissionEntry,
} from "@/types/schedule";

/**
 * Typed schedule configuration supporting "unpublished", "partial", and "published" states.
 * Currently set to "unpublished" until ICT MARJ confirms official dates, timings,
 * venues, and chronological running order.
 */
export const FESTIVAL_SCHEDULE: FestivalScheduleConfig = {
  publishState: "unpublished",
  noticeTitle: "Official Schedule Coming Soon",
  noticeMessage:
    "Official dates, timings, venues, and running order for AKRITI 4.0 at ICT MARJ have not been released yet. Until finalized, the eight confirmed events are presented below as an illustrative discovery sequence.",
  days: [],
  entries: CONFIRMED_EVENTS.map((event, index) => ({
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

/**
 * Joins schedule entries against the centralized CONFIRMED_EVENTS list
 * so event names, slugs, and visual identities are never duplicated.
 */
export function resolveMissionControlEntries(
  schedule: FestivalScheduleConfig,
  events: readonly FestivalEvent[] = CONFIRMED_EVENTS,
  activeDayId?: string | null,
): readonly ResolvedMissionEntry[] {
  const eventMap = new Map(events.map((evt) => [evt.id, evt]));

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
