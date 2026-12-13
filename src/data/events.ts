import {
  BASE_EVENTS,
  CENTRAL_STAR,
  CONSTELLATION_CONNECTIONS,
} from "@/data/events-base";
import {
  FESTIVAL_SCHEDULE,
  resolveEventWithSchedule,
} from "@/data/schedule";
import type { FestivalEvent } from "@/types/event";

export { CENTRAL_STAR, CONSTELLATION_CONNECTIONS };

/**
 * Single centralized data facade for the eight confirmed AKRITI 4.0 events,
 * automatically hydrated with dates, timings, and venues from `FESTIVAL_SCHEDULE`.
 */
export const CONFIRMED_EVENTS: readonly FestivalEvent[] = BASE_EVENTS.map(
  (event) => resolveEventWithSchedule(event, FESTIVAL_SCHEDULE),
);

export function getEventBySlug(slug: string): FestivalEvent | undefined {
  return CONFIRMED_EVENTS.find((event) => event.slug === slug);
}

export function getEventById(id: string): FestivalEvent | undefined {
  return CONFIRMED_EVENTS.find((event) => event.id === id);
}

export function getRelatedEvents(
  currentSlug: string,
  count = 3,
): readonly FestivalEvent[] {
  const index = CONFIRMED_EVENTS.findIndex((event) => event.slug === currentSlug);
  if (index === -1) return CONFIRMED_EVENTS.slice(0, count);

  const related: FestivalEvent[] = [];
  for (let i = 1; i <= CONFIRMED_EVENTS.length - 1 && related.length < count; i++) {
    related.push(CONFIRMED_EVENTS[(index + i) % CONFIRMED_EVENTS.length]);
  }
  return related;
}

export function hasConfirmedScheduleOrVenue(event: FestivalEvent): boolean {
  return Boolean(event.date || event.time || event.venue || event.dayLabel);
}

export function hasAnyEventDetails(event: FestivalEvent): boolean {
  return Boolean(
    event.tagline ||
      event.description ||
      event.category ||
      hasConfirmedScheduleOrVenue(event) ||
      event.eligibility ||
      event.teamSize ||
      event.registrationFee ||
      event.registrationDeadline ||
      (event.registrationRequirements &&
        event.registrationRequirements.length > 0) ||
      (event.rules && event.rules.length > 0) ||
      (event.rounds && event.rounds.length > 0) ||
      (event.prizes && event.prizes.length > 0) ||
      event.certificates ||
      (event.faqs && event.faqs.length > 0) ||
      (event.coordinators && event.coordinators.length > 0),
  );
}
