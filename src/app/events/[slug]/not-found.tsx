import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { SITE_INFO } from "@/lib/navigation";

/**
 * Dedicated 404 page for invalid /events/[slug] routes.
 */
export default function EventNotFound() {
  return (
    <section className="relative z-10 flex min-h-[65vh] items-center justify-center px-4 py-20 sm:px-6">
      <div className="nebula-surface max-w-lg rounded-2xl p-8 text-center sm:p-10">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-[var(--accent-orange)]">
          404 // Unknown Event Coordinate
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Discovery Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          This event slug does not match any of the eight confirmed discoveries
          for {SITE_INFO.name} ({SITE_INFO.theme}).
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/#events"
            className="focus-ring-nebula inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[var(--border-nebula)] bg-[var(--accent-purple)]/20 px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-purple)]/30"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Explore Discoveries</span>
          </Link>
          <Link
            href="/#constellation"
            className="focus-ring-nebula inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[#05070E]/75 px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-white"
          >
            <Compass className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
            <span>Constellation Map</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
