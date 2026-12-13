import Link from "next/link";
import { FooterSecretBeacon } from "@/components/layout/FooterSecretBeacon";
import { FESTIVAL_CONFIG } from "@/data/festival";
import { FESTIVAL_SCHEDULE } from "@/data/schedule";
import { FOOTER_GROUPS, SITE_INFO } from "@/lib/navigation";

/**
 * Global semantic footer displaying AKRITI 4.0 navigation across all sections
 * and honest ICT MARJ pending-confirmation status without invented contact details.
 */
export function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/[0.09] bg-[#04060B] backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Identity */}
          <div className="space-y-3">
            <div className="flex items-center gap-0.5">
              <FooterSecretBeacon />
              <span className="font-display text-base font-bold tracking-[0.08em] text-[var(--text-primary)]">
                {SITE_INFO.name}
              </span>
            </div>
            <p className="font-mono text-xs tracking-[0.18em] text-[var(--accent-blue)]">
              {SITE_INFO.theme} {"//"} {SITE_INFO.institution}
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-[var(--text-secondary)]">
              {SITE_INFO.subtitle}
            </p>
          </div>

          {/* Primary Sections */}
          <div>
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Discoveries
            </h2>
            <ul className="mt-2.5 space-y-0">
              {FOOTER_GROUPS.navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="focus-ring-nebula -ml-2 inline-flex min-h-11 items-center rounded px-2 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Festival Universe Sections */}
          <div>
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Universe
            </h2>
            <ul className="mt-2.5 space-y-0">
              {FOOTER_GROUPS.universe.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="focus-ring-nebula -ml-2 inline-flex min-h-11 items-center rounded px-2 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Telemetry */}
          <div>
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Official Telemetry
            </h2>
            <dl className="mt-4 space-y-2.5 text-sm text-[var(--text-secondary)]">
              <div>
                <dt className="sr-only">Institution</dt>
                <dd className="text-[var(--text-primary)]">
                  {SITE_INFO.institution} — Technical Festival
                </dd>
              </div>
              <div>
                <dt className="sr-only">Dates</dt>
                <dd className="font-mono text-xs">{SITE_INFO.datesLabel}</dd>
              </div>
              <div>
                <dt className="sr-only">Venue</dt>
                <dd className="font-mono text-xs">{SITE_INFO.venueLabel}</dd>
              </div>
              <div>
                <dt className="sr-only">Contact Status</dt>
                <dd className="font-mono text-xs text-[var(--accent-blue)]">
                  {SITE_INFO.contactStatusLabel}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[var(--border-subtle)] pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-[var(--text-muted)]">
            {FESTIVAL_CONFIG.dates.state === "published" &&
            FESTIVAL_SCHEDULE.publishState === "published"
              ? `${SITE_INFO.name} — ${SITE_INFO.institution}.`
              : `${SITE_INFO.name} — ${SITE_INFO.institution}. Official details marked TBA pending confirmation.`}
          </p>
          <p className="font-mono text-[11px] text-[var(--text-muted)]">
            {SITE_INFO.name} {"//"} {SITE_INFO.theme} — {SITE_INFO.institution}
          </p>
        </div>
      </div>
    </footer>
  );
}
