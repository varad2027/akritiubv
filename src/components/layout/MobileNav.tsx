"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Compass, Lock, Orbit, Search, Sparkles, X } from "lucide-react";
import { DISCOVERY_CATALOG, useUniverse } from "@/components/cosmic/UniverseContext";
import { COSMIC_EASE } from "@/lib/motion";
import {
  COSMIC_DESTINATIONS,
  OPEN_COMMAND_PALETTE_EVENT,
  SITE_INFO,
} from "@/lib/navigation";
import { lockDocumentScroll } from "@/lib/scrollLock";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  isOpen: boolean;
  pathname: string;
  exploredCount: number;
  totalEventsCount: number;
  secretsCount: number;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onOpenExploreHub: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/events") {
    return pathname === "/events" || pathname.startsWith("/events/");
  }
  return pathname === href;
}

/**
 * Responsive slide-over mobile navigation drawer with direct access to all 5 primary
 * destinations, dedicated Explore Universe hub trigger, discovery telemetry, and scroll lock.
 */
export function MobileNav({
  isOpen,
  pathname,
  exploredCount,
  totalEventsCount,
  secretsCount,
  returnFocusRef,
  onClose,
  onOpenExploreHub,
}: MobileNavProps) {
  const [showUnavailableNote, setShowUnavailableNote] = useState(false);
  const [showDiscoveryLog, setShowDiscoveryLog] = useState(false);
  const { discoveredSecrets, environmentLabel } = useUniverse();

  const drawerRef = useRef<HTMLDivElement | null>(null);
  const unlockScrollRef = useRef<(() => void) | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const prevOpenRef = useRef(false);

  const activeDestIdx = Math.max(
    1,
    COSMIC_DESTINATIONS.findIndex((item) => isRouteActive(pathname, item.href)) + 1,
  );

  useEffect(() => {
    if (!isOpen) {
      if (prevOpenRef.current) {
        prevOpenRef.current = false;
        window.requestAnimationFrame(() => {
          returnFocusRef.current?.focus();
        });
      }
      return;
    }

    prevOpenRef.current = true;
    const unlockScroll = lockDocumentScroll();
    unlockScrollRef.current = unlockScroll;
    const focusTimer = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key === "Tab" && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);

        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      unlockScroll();
      unlockScrollRef.current = null;
    };
  }, [isOpen, onClose, returnFocusRef]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          ref={drawerRef}
          id="mobile-navigation-drawer"
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 touch-none overscroll-contain bg-[#05070E]/82 backdrop-blur-sm"
            aria-hidden="true"
          />

          {/* Dimensional Drawer Panel */}
          <motion.aside
            initial={{ x: "100%", opacity: 0.72 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "100%", opacity: 0.6 }}
            transition={{ duration: 0.28, ease: COSMIC_EASE }}
            className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col overflow-hidden border-l border-[var(--border-nebula)]/45 bg-[#070B16] p-5 shadow-2xl sm:p-6"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.16),rgba(124,58,237,0.12)_48%,transparent_72%)]"
            />

            <div className="relative z-10 flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div>
                <p className="font-display text-sm font-bold tracking-wider text-[var(--text-primary)]">
                  {SITE_INFO.name}
                </p>
                <p className="font-mono text-[10px] tracking-[0.2em] text-[var(--accent-blue)]">
                  {SITE_INFO.theme}
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                className="focus-ring-nebula inline-flex h-11 w-11 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Dedicated Explore Universe Hub & Command Search */}
            <div className="relative z-10 mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  unlockScrollRef.current?.();
                  onOpenExploreHub();
                }}
                className="focus-ring-nebula flex min-h-12 w-full items-center justify-between rounded-xl border border-[var(--border-nebula)]/65 bg-gradient-to-r from-[var(--accent-purple)]/24 via-[var(--accent-violet)]/16 to-[var(--accent-blue)]/20 px-4 py-3 text-left transition-all hover:brightness-110 active:scale-[0.99]"
              >
                <span className="flex items-center gap-2.5">
                  <Orbit className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
                  <span>
                    <span className="block font-display text-sm font-bold text-white">
                      Explore Universe
                    </span>
                    <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--accent-blue)]">
                      Interactive Star Map
                    </span>
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 text-white" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  unlockScrollRef.current?.();
                  onClose();
                  window.dispatchEvent(new Event(OPEN_COMMAND_PALETTE_EVENT));
                }}
                className="focus-ring-nebula flex min-h-11 w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/80 px-3.5 py-2 text-left text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-blue)]/55 hover:text-white"
              >
                <span className="flex items-center gap-2">
                  <Search className="h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />
                  <span>Search Destinations & Events</span>
                </span>
                <span className="font-mono text-[10px] text-[var(--text-muted)]">
                  Quick Nav
                </span>
              </button>
            </div>

            {/* Sector Telemetry Toggle */}
            <button
              type="button"
              onClick={() => setShowDiscoveryLog((prev) => !prev)}
              aria-expanded={showDiscoveryLog}
              className="focus-ring-nebula relative z-10 mt-3 flex min-h-11 w-full items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[#05070E]/75 px-3 py-2 text-left font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-blue)]/50"
            >
              <span>
                Sector 0{activeDestIdx}/0{COSMIC_DESTINATIONS.length} · {environmentLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 text-[var(--accent-blue)]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {exploredCount}/{totalEventsCount}
                {secretsCount > 0 ? ` · +${secretsCount}` : ""}
              </span>
            </button>

            {showDiscoveryLog && (
              <div className="relative z-10 mt-2 max-h-40 space-y-1.5 overflow-y-auto rounded-lg border border-[var(--border-nebula)]/45 bg-[#05070E]/92 p-2.5">
                {DISCOVERY_CATALOG.map((entry) => {
                  const unlocked = discoveredSecrets.includes(entry.id);
                  return (
                    <div
                      key={entry.id}
                      className="rounded border border-white/[0.05] bg-white/[0.02] px-2.5 py-1.5"
                    >
                      <p
                        className="font-mono text-[10px] font-semibold uppercase tracking-wider"
                        style={{
                          color: unlocked ? entry.accentColor : "var(--text-secondary)",
                        }}
                      >
                        {unlocked ? entry.title : `Locked · Tier ${entry.tier}`}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">
                        {unlocked ? entry.unlockedDetail : `Clue: ${entry.clue}`}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* 5 Primary Destination Links */}
            <nav
              data-modal-scroll="true"
              aria-label="Mobile destination navigation"
              className="relative z-10 mt-4 flex-1 overflow-y-auto overscroll-contain"
            >
              <ul className="space-y-1.5">
                {COSMIC_DESTINATIONS.map((dest, index) => {
                  const isActive = isRouteActive(pathname, dest.href);

                  return (
                    <motion.li
                      key={dest.id}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.22,
                        delay: 0.03 + index * 0.02,
                        ease: COSMIC_EASE,
                      }}
                    >
                      <Link
                        href={dest.href}
                        onClick={() => {
                          unlockScrollRef.current?.();
                          onClose();
                        }}
                        aria-current={isActive ? "page" : undefined}
                        className={cn(
                          "focus-ring-nebula flex min-h-12 items-center justify-between rounded-xl px-3.5 py-2.5 transition-colors",
                          isActive
                            ? "border border-[var(--border-nebula)] bg-[var(--accent-purple)]/18 text-[var(--text-primary)] shadow-[0_0_16px_rgba(168,85,247,0.18)]"
                            : "border border-transparent text-[var(--text-secondary)] hover:bg-white/[0.04] hover:text-[var(--text-primary)]",
                        )}
                      >
                        <span>
                          <span className="flex items-center gap-2 text-sm font-semibold">
                            {isActive && (
                              <span
                                className="h-2 w-2 rounded-full bg-[var(--accent-blue)] shadow-[0_0_8px_var(--accent-blue)]"
                                aria-hidden="true"
                              />
                            )}
                            <span>{dest.label}</span>
                          </span>
                          <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-muted)]">
                            {dest.cosmicName}
                          </span>
                        </span>
                        <span className="font-mono text-[11px] text-[var(--text-muted)]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </Link>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            <div className="mt-4 space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
              <Link
                href="/events#constellation"
                onClick={() => {
                  unlockScrollRef.current?.();
                  onClose();
                }}
                className="focus-ring-nebula inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-[var(--accent-blue)]/40 bg-[var(--accent-blue)]/10 px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-blue)]/20"
              >
                <Compass className="h-4 w-4 text-[var(--accent-blue)]" aria-hidden="true" />
                <span>Events Constellation</span>
              </Link>

              <button
                type="button"
                onClick={() => setShowUnavailableNote((prev) => !prev)}
                aria-expanded={showUnavailableNote}
                className="focus-ring-nebula inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md border border-[var(--accent-orange)]/45 bg-[var(--accent-orange)]/10 px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-orange)]/18"
              >
                <Lock className="h-4 w-4 text-[var(--accent-orange)]" aria-hidden="true" />
                <span>Register (Unavailable)</span>
              </button>

              {showUnavailableNote && (
                <p
                  role="status"
                  aria-live="polite"
                  className="rounded-md border border-[var(--accent-orange)]/30 bg-[var(--accent-orange)]/10 px-3 py-2 font-mono text-[11px] leading-relaxed text-[var(--text-primary)]"
                >
                  {SITE_INFO.registrationNotice}
                </p>
              )}

              <p className="pt-1 font-mono text-[11px] text-[var(--text-muted)]">
                {SITE_INFO.institution} {"//"} {SITE_INFO.datesLabel}
              </p>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
