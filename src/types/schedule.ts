import type { FestivalEvent } from "@/types/event";
import type { PublicationState } from "@/types/festival";

export type SchedulePublishState = PublicationState;

export interface ScheduleEntry {
  id: string;
  eventId: string;
  sequenceOrder: number;
  dayId: string | null;
  dayLabel: string | null;
  dateLabel: string | null;
  timeSlot: string | null;
  venue: string | null;
  scheduleStatus: "pending" | "confirmed";
}

export interface ScheduleDay {
  id: string;
  label: string;
  dateLabel: string | null;
}

export interface FestivalScheduleConfig {
  publishState: SchedulePublishState;
  noticeTitle: string;
  noticeMessage: string;
  days: readonly ScheduleDay[];
  entries: readonly ScheduleEntry[];
}

export interface ResolvedMissionEntry {
  entry: ScheduleEntry;
  event: FestivalEvent;
}
