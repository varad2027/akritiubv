import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SITE_INFO } from "@/lib/navigation";

/**
 * Custom 404 boundary for unimplemented or unknown routes.
 */
export default function NotFound() {
  return (
    <section className="nebula-placeholder-backdrop relative flex min-h-[65vh] items-center justify-center px-4 py-20 sm:px-6">
      <div className="nebula-grid-overlay pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div className="nebula-surface max-w-lg rounded-2xl p-8 text-center sm:p-10">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-[var(--accent-orange)]">
          404 // Coordinate Not Found
        </p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Signal Lost in Deep Space
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          The requested sector on {SITE_INFO.name} ({SITE_INFO.theme}) does not exist yet
          or is scheduled for an upcoming implementation milestone.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--border-nebula)] bg-[var(--accent-purple)]/20 px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-purple)]/30"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to Home</span>
          </Link>
          <Link
            href="/events"
            className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[#05070E]/75 px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-white"
          >
            <span>Explore Events</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
