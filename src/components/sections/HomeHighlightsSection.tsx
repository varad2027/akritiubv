"use client";

import Link from "next/link";
import {
  ArrowRight,
  Compass,
  FlaskConical,
  Orbit,
  Radio,
  Sparkles,
} from "lucide-react";
import { CONFIRMED_EVENTS } from "@/data/events";
import {
  COSMIC_DESTINATIONS,
  OPEN_UNIVERSE_HUB_EVENT,
  SITE_INFO,
  type DestinationId,
} from "@/lib/navigation";

const DESTINATION_ICONS: Record<Exclude<DestinationId, "home">, typeof Compass> = {
  events: Compass,
  experiences: FlaskConical,
  universe: Orbit,
  contact: Radio,
};

/**
 * Focused Home highlights & multi-page navigation gateways below the Hero:
 * introduces the 4 deep-space destinations, showcases all 8 confirmed AKRITI 4.0
 * event portals, and offers quick launch into the Explore Universe cosmic hub.
 */
export function HomeHighlightsSection() {
  const gatewayDestinations = COSMIC_DESTINATIONS.filter(
    (d): d is typeof d & { id: Exclude<DestinationId, "home"> } =>
      d.id !== "home",
  );

  return (
    <section
      id="home-highlights"
      aria-labelledby="home-highlights-heading"
      className="section-anchor relative z-10 border-b border-[var(--border-subtle)] bg-[#05070E]/74 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Sector Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-blue)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>AKRITI 4.0 {"//"} {SITE_INFO.institution}</span>
            </div>
            <h2
              id="home-highlights-heading"
              className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl"
            >
              Navigate the <span className="text-gradient-nebula">Universe</span>
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {SITE_INFO.subtitle} Jump directly into any sector below or launch
              the interactive cosmic map to traverse orbital connections.
            </p>
          </div>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_UNIVERSE_HUB_EVENT))}
            className="focus-ring-nebula inline-flex min-h-12 shrink-0 items-center justify-center gap-2.5 self-start rounded-lg border border-[var(--border-nebula)] bg-gradient-to-r from-[var(--accent-purple)]/28 via-[var(--accent-violet)]/20 to-[var(--accent-blue)]/25 px-5 py-3 text-sm font-semibold tracking-wide text-white shadow-[0_0_24px_rgba(168,85,247,0.24)] transition-all hover:border-[var(--accent-blue)]/75 hover:brightness-110 lg:self-auto"
          >
            <Orbit className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
            <span>Open Explore Universe</span>
          </button>
        </div>

        {/* 4 Destination Portals */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {gatewayDestinations.map((dest) => {
            const Icon = DESTINATION_ICONS[dest.id];
            return (
              <Link
                key={dest.id}
                href={dest.href}
                data-warp-accent={dest.accentColor}
                className="focus-ring-nebula nebula-surface akriti-warp-source group flex min-h-11 flex-col justify-between rounded-2xl p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/25"
                style={{
                  boxShadow: `inset 0 1px 0 rgba(255,255,255,0.06)`,
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#05070E]/80"
                      style={{ color: dest.accentColor }}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
                      {dest.code}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-[var(--text-primary)] group-hover:text-white">
                    {dest.label}
                  </h3>
                  <p
                    className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em]"
                    style={{ color: dest.accentColor }}
                  >
                    {dest.cosmicName}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                    {dest.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 font-mono text-xs uppercase tracking-[0.16em] text-[var(--text-primary)]">
                  <span>Enter {dest.label}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    style={{ color: dest.accentColor }}
                    aria-hidden="true"
                  />
                </div>
              </Link>
            );
          })}
        </div>

        {/* Confirmed 8 Event Quick-Access Strip */}
        <div className="mt-12 rounded-2xl border border-[var(--border-subtle)] bg-[#080D1D]/78 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--accent-blue)]">
                Confirmed Event Portals · 08 Active
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-[var(--text-primary)]">
                Jump Directly to Any Confirmed Event
              </h3>
            </div>
            <Link
              href="/events#constellation"
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[#05070E]/80 px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-blue)]/60 hover:text-[var(--accent-blue)]"
            >
              <Compass className="h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />
              <span>Interactive Constellation</span>
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap gap-2.5">
            {CONFIRMED_EVENTS.map((evt) => (
              <Link
                key={evt.id}
                href={`/events/${evt.slug}`}
                data-warp-accent={evt.constellationPosition.accentColor}
                className="focus-ring-nebula akriti-warp-source inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/75 px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-white/25 hover:text-white"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: evt.constellationPosition.accentColor }}
                  aria-hidden="true"
                />
                <span>{evt.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
