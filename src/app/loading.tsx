/**
 * Minimal transparent Suspense boundary fallback so global CosmicBackdrop,
 * CosmicParticles, and CosmicTransitionOverlay remain uninterrupted during
 * App Router segment streaming (never flashing an opaque loading screen).
 */
export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[65vh] items-center justify-center px-4"
    >
      <span
        className="h-2.5 w-2.5 animate-pulse rounded-full bg-[var(--accent-blue)]/70 shadow-[0_0_16px_var(--accent-blue)]"
        aria-hidden="true"
      />
      <span className="sr-only">Loading page content</span>
    </div>
  );
}
