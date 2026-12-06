/**
 * Accessible keyboard-first skip link targeting the primary <main> landmark.
 */
export function SkipToContent() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:bg-[var(--bg-navy)] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:tracking-wider focus:text-[var(--text-primary)] focus:ring-2 focus:ring-[var(--accent-blue)]"
    >
      SKIP TO MAIN CONTENT
    </a>
  );
}
