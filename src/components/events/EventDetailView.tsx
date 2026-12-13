import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CalendarClock,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  FileText,
  HelpCircle,
  Info,
  Layers,
  MapPin,
  Tag,
  UserCheck,
  Users,
} from "lucide-react";
import {
  EventEnergyFilaments,
  EventEntranceGroup,
  EventPortalTelemetry,
} from "@/components/events/EventDestinationMotion";
import { EventMotif } from "@/components/events/EventMotif";
import { SectionReveal } from "@/components/motion/CosmicReveal";
import {
  hasAnyEventDetails,
  hasConfirmedScheduleOrVenue,
} from "@/data/events";
import { SITE_INFO } from "@/lib/navigation";
import type { FestivalEvent } from "@/types/event";

interface EventDetailViewProps {
  event: FestivalEvent;
  relatedEvents: readonly FestivalEvent[];
}

/**
 * Reusable Server Component template for dedicated /events/[slug] pages.
 * Renders confirmed official metadata when supplied and presents a refined
 * "Official Details Pending" state when fields are unavailable.
 */
export function EventDetailView({
  event,
  relatedEvents,
}: EventDetailViewProps) {
  const primary = event.constellationPosition.accentColor;
  const secondary = event.visualIdentity.secondaryColor;

  const hasConfirmedSchedule = hasConfirmedScheduleOrVenue(event);
  const hasAnyConfirmedMetadata = hasAnyEventDetails(event);
  const teamSizeText = event.teamSize
    ? event.teamSize.label ??
      (event.teamSize.min === event.teamSize.max
        ? `${event.teamSize.min} ${event.teamSize.min === 1 ? "Participant" : "Participants"}`
        : `${event.teamSize.min}–${event.teamSize.max} Participants`)
    : null;
  const hasParticipationSpecs = Boolean(
    event.eligibility ||
      teamSizeText ||
      event.registrationFee ||
      event.registrationDeadline ||
      (event.registrationRequirements && event.registrationRequirements.length > 0),
  );

  return (
    <article className="relative z-10 pb-20 pt-8 sm:pb-24 sm:pt-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--text-secondary)]"
        >
          <Link
            href="/"
            className="focus-ring-nebula rounded px-1 py-0.5 transition-colors hover:text-[var(--text-primary)]"
          >
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
          <Link
            href="/events"
            className="focus-ring-nebula rounded px-1 py-0.5 transition-colors hover:text-[var(--text-primary)]"
          >
            Events
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
          <span aria-current="page" className="text-[var(--text-primary)]">
            {event.name}
          </span>
        </nav>

        {/* 1 & 2. Event Identity / Hero Section & Event Name */}
        <header
          className="nebula-surface relative overflow-hidden rounded-2xl p-6 sm:p-10"
          style={{
            borderColor: `${primary}45`,
            boxShadow: `0 20px 60px -28px ${primary}55`,
          }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px]"
            style={{
              background: `linear-gradient(90deg, ${primary}, ${secondary}, transparent)`,
            }}
          />
          <EventEnergyFilaments
            primaryColor={primary}
            secondaryColor={secondary}
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <EventEntranceGroup
              variant="heading"
              className="space-y-4 lg:col-span-8"
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: primary,
                    boxShadow: `0 0 12px ${primary}`,
                  }}
                  aria-hidden="true"
                />
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--text-secondary)]">
                  {event.code} {"//"} {SITE_INFO.name} {"//"} {SITE_INFO.institution}
                </span>
              </div>

              <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
                {event.name}
              </h1>

              {event.tagline && (
                <p className="max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                  {event.tagline}
                </p>
              )}

              {event.category && (
                <div>
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs uppercase tracking-wider text-[var(--text-primary)]"
                    style={{
                      borderColor: `${primary}55`,
                      backgroundColor: `${primary}18`,
                    }}
                  >
                    <Tag className="h-3 w-3" aria-hidden="true" />
                    {event.category}
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/events"
                  data-warp-accent={primary}
                  className="focus-ring-nebula akriti-warp-source inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[#05070E]/75 px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-blue)]/60 hover:text-[var(--accent-blue)]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back to Events</span>
                </Link>

                <Link
                  href="/events#constellation"
                  data-warp-accent={primary}
                  className="focus-ring-nebula akriti-warp-source inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[#05070E]/55 px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-white/25 hover:text-white"
                >
                  <Compass className="h-4 w-4 text-[var(--accent-violet)]" aria-hidden="true" />
                  <span>View Constellation</span>
                </Link>

                <EventPortalTelemetry eventId={event.id} primaryColor={primary} />
              </div>
            </EventEntranceGroup>

            {/* Individual Visual Motif Showcase */}
            <EventEntranceGroup
              variant="artwork"
              className="lg:col-span-4"
            >
              <div
                className="relative flex h-44 w-full items-center justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-[#05070E]/90 sm:h-52"
                style={{
                  backgroundImage: `radial-gradient(circle at 50% 50%, ${primary}28 0%, ${secondary}16 48%, transparent 78%)`,
                }}
              >
                <span
                  aria-hidden="true"
                  className="animate-orbital-spin pointer-events-none absolute h-36 w-36 rounded-full border border-dashed opacity-45 motion-reduce:hidden"
                  style={{ borderColor: `${primary}66` }}
                />
                <span
                  aria-hidden="true"
                  className="animate-orbital-spin-reverse pointer-events-none absolute h-24 w-24 rounded-full border border-dotted opacity-40 motion-reduce:hidden"
                  style={{ borderColor: `${secondary}66` }}
                />
                <EventMotif
                  motif={event.visualIdentity.motif}
                  primaryColor={primary}
                  secondaryColor={secondary}
                  className="relative z-10 h-32 w-48"
                />
              </div>
            </EventEntranceGroup>
          </div>
        </header>

        {/* Main Content Grid */}
        <EventEntranceGroup variant="supporting">
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Column: Description, Rules & Pending Notice */}
            <div className="space-y-6 lg:col-span-8">
              {/* 3. Official Description (only if available) */}
              {event.description && (
                <section
                  aria-labelledby="event-overview-heading"
                  className="nebula-surface rounded-2xl p-6 sm:p-8"
                >
                  <h2
                    id="event-overview-heading"
                    className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-blue)]"
                  >
                    Official Overview
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-[var(--text-secondary)]">
                    {event.description}
                  </p>
                </section>
              )}

              {/* 5. Rules Section (only if official rules exist) */}
              {event.rules && event.rules.length > 0 && (
                <section
                  aria-labelledby="event-rules-heading"
                  className="nebula-surface rounded-2xl p-6 sm:p-8"
                >
                  <h2
                    id="event-rules-heading"
                    className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-blue)]"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    Official Rules &amp; Guidelines
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {event.rules.map((rule, idx) => (
                      <li
                        key={idx}
                        className="flex gap-3 rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/55 p-3.5 text-sm leading-relaxed text-[var(--text-secondary)]"
                      >
                        <span className="font-mono text-xs font-semibold text-[var(--accent-blue)]">
                          {String(idx + 1).padStart(2, "0")}.
                        </span>
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Rounds / Format Breakdown (only when supplied) */}
              {event.rounds && event.rounds.length > 0 && (
                <section
                  aria-labelledby="event-rounds-heading"
                  className="nebula-surface rounded-2xl p-6 sm:p-8"
                >
                  <h2
                    id="event-rounds-heading"
                    className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-violet)]"
                  >
                    <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                    Rounds &amp; Structure
                  </h2>
                  <ol className="mt-4 space-y-3">
                    {event.rounds.map((round, idx) => (
                      <li
                        key={idx}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/55 p-4"
                      >
                        <p className="font-mono text-xs uppercase tracking-wider text-[var(--accent-blue)]">
                          Round {String(idx + 1).padStart(2, "0")} {"//"} {round.title}
                        </p>
                        <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {round.description}
                        </p>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {/* Prizes & Certificates (only when supplied) */}
              {((event.prizes && event.prizes.length > 0) || event.certificates) && (
                <section
                  aria-labelledby="event-prizes-heading"
                  className="nebula-surface rounded-2xl p-6 sm:p-8"
                >
                  <h2
                    id="event-prizes-heading"
                    className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-orange)]"
                  >
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    Prizes &amp; Recognition
                  </h2>
                  {event.prizes && event.prizes.length > 0 && (
                    <ul className="mt-4 space-y-2">
                      {event.prizes.map((prize, idx) => (
                        <li
                          key={idx}
                          className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/55 px-4 py-3 text-sm text-[var(--text-primary)]"
                        >
                          {prize}
                        </li>
                      ))}
                    </ul>
                  )}
                  {event.certificates && (
                    <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {event.certificates}
                    </p>
                  )}
                </section>
              )}

              {/* Frequently Asked Questions (only when supplied) */}
              {event.faqs && event.faqs.length > 0 && (
                <section
                  aria-labelledby="event-faqs-heading"
                  className="nebula-surface rounded-2xl p-6 sm:p-8"
                >
                  <h2
                    id="event-faqs-heading"
                    className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-blue)]"
                  >
                    <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Frequently Asked Questions
                  </h2>
                  <dl className="mt-4 space-y-3">
                    {event.faqs.map((faq, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/55 p-4"
                      >
                        <dt className="text-sm font-semibold text-[var(--text-primary)]">
                          {faq.question}
                        </dt>
                        <dd className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                          {faq.answer}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              {/* Polished "Official Details Pending" State when details are not yet published */}
              {!hasAnyConfirmedMetadata && (
                <section
                  aria-labelledby="event-pending-heading"
                  className="nebula-surface rounded-2xl p-6 sm:p-8"
                >
                  <div className="flex items-start gap-3.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--accent-blue)]/30 bg-[var(--accent-blue)]/10">
                      <Info
                        className="h-5 w-5 text-[var(--accent-blue)]"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="space-y-2">
                      <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-blue)]">
                        Status {"//"} Awaiting Official Release
                      </p>
                      <h2
                        id="event-pending-heading"
                        className="font-display text-xl font-bold text-[var(--text-primary)] sm:text-2xl"
                      >
                        Official Details Pending
                      </h2>
                      <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                        {event.name} is an officially confirmed event of{" "}
                        {SITE_INFO.name} ({SITE_INFO.theme}) at{" "}
                        {SITE_INFO.institution}. The official description, schedule,
                        venue, rules, and registration details will be published on
                        this page as soon as they are confirmed by the organizing
                        committee.
                      </p>
                    </div>
                  </div>
                </section>
              )}
            </div>

            {/* Right Column: 4. Event Information, 6. Confirmed Date/Time/Venue, 7. Registration */}
            <aside className="space-y-6 lg:col-span-4">
              <section
                aria-labelledby="event-info-heading"
                className="nebula-surface rounded-2xl p-6"
              >
                <h2
                  id="event-info-heading"
                  className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]"
                >
                  Event Information
                </h2>

                <dl className="mt-4 space-y-3">
                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5">
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      Discovery ID
                    </dt>
                    <dd className="mt-1 font-mono text-sm font-medium text-[var(--text-primary)]">
                      {event.code} {"//"} {SITE_INFO.name}
                    </dd>
                  </div>

                  <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5">
                    <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      Host Institution
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                      {SITE_INFO.institution}
                    </dd>
                  </div>

                  {event.category && (
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5">
                      <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        <Tag className="h-3 w-3 text-[var(--accent-violet)]" aria-hidden="true" />
                        Category
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-[var(--text-primary)]">
                        {event.category}
                      </dd>
                    </div>
                  )}

                  {event.date && (
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5">
                      <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        <CalendarClock className="h-3 w-3 text-[var(--accent-blue)]" aria-hidden="true" />
                        Date
                      </dt>
                      <dd className="mt-1 font-mono text-sm text-[var(--text-primary)]">
                        {event.date}
                      </dd>
                    </div>
                  )}

                  {event.time && (
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5">
                      <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        <Clock className="h-3 w-3 text-[var(--accent-blue)]" aria-hidden="true" />
                        Time
                      </dt>
                      <dd className="mt-1 font-mono text-sm text-[var(--text-primary)]">
                        {event.time}
                      </dd>
                    </div>
                  )}

                  {event.venue && (
                    <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5">
                      <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        <MapPin className="h-3 w-3 text-[var(--accent-orange)]" aria-hidden="true" />
                        Venue
                      </dt>
                      <dd className="mt-1 text-sm text-[var(--text-primary)]">
                        {event.venue}
                      </dd>
                    </div>
                  )}
                </dl>

                {!hasConfirmedSchedule && (
                  <p className="mt-4 rounded-lg border border-dashed border-[var(--border-subtle)] bg-[#05070E]/45 px-3.5 py-3 font-mono text-xs leading-relaxed text-[var(--text-secondary)]">
                    Date, time, and venue have not yet been announced.
                  </p>
                )}
              </section>

              {/* Participation, Team Size & Eligibility Specs (only when supplied) */}
              {hasParticipationSpecs && (
                <section
                  aria-labelledby="event-participation-heading"
                  className="nebula-surface rounded-2xl p-6"
                >
                  <h2
                    id="event-participation-heading"
                    className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]"
                  >
                    Participation &amp; Entry
                  </h2>
                  <dl className="mt-4 space-y-3">
                    {teamSizeText && (
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5">
                        <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                          <Users className="h-3 w-3 text-[var(--accent-blue)]" aria-hidden="true" />
                          Team Size
                        </dt>
                        <dd className="mt-1 text-sm text-[var(--text-primary)]">
                          {teamSizeText}
                        </dd>
                      </div>
                    )}
                    {event.eligibility && (
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5">
                        <dt className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                          <UserCheck className="h-3 w-3 text-[var(--accent-violet)]" aria-hidden="true" />
                          Eligibility
                        </dt>
                        <dd className="mt-1 text-sm text-[var(--text-primary)]">
                          {event.eligibility}
                        </dd>
                      </div>
                    )}
                    {event.registrationFee && (
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5">
                        <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                          Registration Fee
                        </dt>
                        <dd className="mt-1 font-mono text-sm text-[var(--text-primary)]">
                          {event.registrationFee}
                        </dd>
                      </div>
                    )}
                    {event.registrationDeadline && (
                      <div className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5">
                        <dt className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                          Registration Deadline
                        </dt>
                        <dd className="mt-1 font-mono text-sm text-[var(--text-primary)]">
                          {event.registrationDeadline}
                        </dd>
                      </div>
                    )}
                  </dl>
                  {event.registrationRequirements &&
                    event.registrationRequirements.length > 0 && (
                      <div className="mt-3 rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5">
                        <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                          Requirements
                        </p>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                          {event.registrationRequirements.map((req, idx) => (
                            <li key={idx}>{req}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                </section>
              )}

              {/* Event Coordinators (only when confirmed) */}
              {event.coordinators && event.coordinators.length > 0 && (
                <section
                  aria-labelledby="event-coordinators-heading"
                  className="nebula-surface rounded-2xl p-6"
                >
                  <h2
                    id="event-coordinators-heading"
                    className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]"
                  >
                    Event Coordinators
                  </h2>
                  <ul className="mt-4 space-y-3">
                    {event.coordinators.map((coord, idx) => (
                      <li
                        key={idx}
                        className="rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/60 p-3.5"
                      >
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          {coord.name}
                        </p>
                        {coord.role && (
                          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--accent-blue)]">
                            {coord.role}
                          </p>
                        )}
                        {coord.phone && (
                          <p className="mt-1.5 font-mono text-xs text-[var(--text-secondary)]">
                            <a href={`tel:${coord.phone}`} className="hover:text-white">
                              {coord.phone}
                            </a>
                          </p>
                        )}
                        {coord.email && (
                          <p className="mt-0.5 break-all font-mono text-xs text-[var(--accent-blue)]">
                            <a href={`mailto:${coord.email}`} className="hover:underline">
                              {coord.email}
                            </a>
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* 7. Registration Section (supports open with URL and explicit closed state) */}
              {event.registrationStatus === "open" && event.registrationUrl && (
                <section
                  aria-labelledby="event-registration-heading"
                  className="nebula-surface rounded-2xl p-6"
                >
                  <h2
                    id="event-registration-heading"
                    className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-orange)]"
                  >
                    Registration
                  </h2>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    Official registration is open for {event.name}.
                  </p>
                  <a
                    href={event.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-ring-nebula mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-orange)] px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                  >
                    <span>Register Now</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </section>
              )}
              {event.registrationStatus === "closed" && (
                <section
                  aria-labelledby="event-registration-closed-heading"
                  className="nebula-surface rounded-2xl p-6"
                >
                  <h2
                    id="event-registration-closed-heading"
                    className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]"
                  >
                    Registration Closed
                  </h2>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    Registrations for {event.name} are now closed.
                  </p>
                </section>
              )}
            </aside>
          </div>
        </EventEntranceGroup>

        {/* 8. Related Events Section */}
        <SectionReveal>
          <section
            aria-labelledby="related-events-heading"
            className="mt-14 border-t border-[var(--border-subtle)] pt-12"
          >
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-blue)]">
                  Continue Exploring
                </p>
                <h2
                  id="related-events-heading"
                  className="mt-1.5 font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl"
                >
                  Other AKRITI 4.0 Discoveries
                </h2>
              </div>

              <Link
                href="/events"
                className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[#0A0F1F]/75 px-4 py-2 font-mono text-xs uppercase tracking-wider text-[var(--text-primary)] transition-colors hover:border-[var(--accent-blue)]/60 hover:text-[var(--accent-blue)]"
              >
                <span>View All 8 Events</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {relatedEvents.map((rel) => {
                const relPrimary = rel.constellationPosition.accentColor;
                const relSecondary = rel.visualIdentity.secondaryColor;

                return (
                  <Link
                    key={rel.id}
                    href={`/events/${rel.slug}`}
                    data-warp-accent={relPrimary}
                    className="focus-ring-nebula akriti-warp-source group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#0A0F1F]/75 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/30 hover:bg-[#0D1428]/90"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[2px] opacity-65 transition-opacity group-hover:opacity-100"
                      style={{
                        background: `linear-gradient(90deg, ${relPrimary}, ${relSecondary}, transparent)`,
                      }}
                    />

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                          {rel.code}
                        </span>
                        <ArrowRight
                          className="h-4 w-4 text-[var(--text-secondary)] transition-transform group-hover:translate-x-0.5 group-hover:text-white"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-[#05070E]/85">
                          <EventMotif
                            motif={rel.visualIdentity.motif}
                            primaryColor={relPrimary}
                            secondaryColor={relSecondary}
                            className="h-12 w-16"
                          />
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-display text-lg font-bold text-[var(--text-primary)]">
                            {rel.name}
                          </h3>
                          <p className="mt-1 text-xs text-[var(--text-secondary)]">
                            {rel.category ?? "Official Details Pending"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </SectionReveal>
      </div>
    </article>
  );
}
