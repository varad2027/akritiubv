"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Lock, Menu, Sparkles } from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { DISCOVERY_CATALOG, useUniverse } from "@/components/cosmic/UniverseContext";
import { MobileNav } from "@/components/layout/MobileNav";
import {
  ALL_SECTION_ITEMS,
  PRIMARY_NAV_ITEMS,
  SITE_INFO,
  UNIVERSE_NAV_ITEMS,
} from "@/lib/navigation";
import { NAVBAR_INDICATOR_SPRING } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * Global sticky navigation bar with smooth section navigation,
 * IntersectionObserver tracking across all 11 sections, an accessible
 * Universe disclosure menu, and clear CTA hierarchy.
 */
export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { triggerSectionCue } = usePageTransition();
  const {
    exploredEventIds,
    discoveredSecrets,
    totalEventsCount,
    environmentLabel,
  } = useUniverse();

  const [activeSection, setActiveSection] = useState<string>("hero");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [universeOpen, setUniverseOpen] = useState(false);
  const [discoveryOpen, setDiscoveryOpen] = useState(false);
  const [registerNoticeVisible, setRegisterNoticeVisible] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const universeMenuRef = useRef<HTMLDivElement | null>(null);
  const discoveryMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const scrollBarRef = useRef<HTMLDivElement | null>(null);
  const manualTargetRef = useRef<{ id: string; until: number } | null>(null);

  useEffect(() => {
    let rafId = 0;

    const resolveActiveSection = (): string => {
      const y = window.scrollY;
      if (y < 80) return "hero";

      const elements = ALL_SECTION_ITEMS.map((item) =>
        document.getElementById(item.id),
      ).filter((el): el is HTMLElement => el !== null);

      if (elements.length === 0) return "hero";

      const footerEl = document.querySelector("footer");
      const nearBottom =
        window.innerHeight + y >= document.documentElement.scrollHeight - 160 ||
        Boolean(footerEl && footerEl.getBoundingClientRect().top < window.innerHeight * 0.65);
      if (nearBottom) {
        const lastEl = elements[elements.length - 1];
        if (lastEl && lastEl.getBoundingClientRect().top < window.innerHeight * 0.9) {
          return lastEl.id;
        }
      }

      const anchorY = Math.min(window.innerHeight * 0.34, 240);
      const spanning = elements.find((el) => {
        const rect = el.getBoundingClientRect();
        return rect.top <= anchorY && rect.bottom > anchorY;
      });
      if (spanning) return spanning.id;

      let candidate = elements[0].id;
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= anchorY) {
          candidate = el.id;
        } else {
          break;
        }
      }
      return candidate;
    };

    const syncScrollState = () => {
      rafId = 0;
      setScrolled(window.scrollY > 24);

      if (scrollBarRef.current) {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight,
        );
        const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
        scrollBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      if (!isHome) return;

      const lock = manualTargetRef.current;
      if (lock && Date.now() < lock.until) {
        setActiveSection((prev) => (prev === lock.id ? prev : lock.id));
        return;
      }
      manualTargetRef.current = null;

      const nextId = resolveActiveSection();
      setActiveSection((prev) => (prev === nextId ? prev : nextId));
    };

    const scheduleSync = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(syncScrollState);
    };

    syncScrollState();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (isHome) {
      const elements = ALL_SECTION_ITEMS.map((item) =>
        document.getElementById(item.id),
      ).filter((el): el is HTMLElement => el !== null);

      if (elements.length > 0) {
        observer = new IntersectionObserver(scheduleSync, {
          threshold: [0, 0.25, 0.5],
        });
        elements.forEach((el) => observer?.observe(el));
      }
    }

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      observer?.disconnect();
    };
  }, [isHome]);

  useEffect(() => {
    if (!registerNoticeVisible && !universeOpen && !discoveryOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setRegisterNoticeVisible(false);
        setUniverseOpen(false);
        setDiscoveryOpen(false);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (
        universeOpen &&
        universeMenuRef.current &&
        !universeMenuRef.current.contains(event.target as Node)
      ) {
        setUniverseOpen(false);
      }
      if (
        discoveryOpen &&
        discoveryMenuRef.current &&
        !discoveryMenuRef.current.contains(event.target as Node)
      ) {
        setDiscoveryOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handlePointerDown);
    };
  }, [registerNoticeVisible, universeOpen, discoveryOpen]);

  const handleSectionSelect = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string,
    href: string,
  ) => {
    setUniverseOpen(false);
    // Clear browser focus highlight after mouse click while preserving keyboard Tab focus
    if (event.detail > 0) {
      event.currentTarget.blur();
    }

    if (!isHome) return;

    const target = document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    manualTargetRef.current = prefersReduced
      ? null
      : { id, until: Date.now() + 750 };
    target.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });
    setActiveSection(id);
    if (id !== "hero") {
      triggerSectionCue(id);
    }
    window.history.replaceState(null, "", href);
  };

  const isUniverseSectionActive =
    isHome && UNIVERSE_NAV_ITEMS.some((item) => item.id === activeSection);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-colors duration-300",
          scrolled
            ? "border-[var(--border-subtle)] bg-[#05070E]/88 backdrop-blur-md"
            : "border-white/[0.06] bg-[#05070E]/60 backdrop-blur-sm",
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand Mark */}
          <Link
            href={isHome ? "#hero" : "/"}
            onClick={(e) => handleSectionSelect(e, "hero", "#hero")}
            className="focus-ring-nebula group flex min-h-11 shrink-0 items-center gap-3 rounded-md py-1"
            aria-label={`${SITE_INFO.name} — ${SITE_INFO.theme} (${SITE_INFO.institution})`}
          >
            <span
              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-navy)] transition-colors duration-200 group-hover:border-[var(--border-nebula)]"
              aria-hidden="true"
            >
              <span className="animate-orbital-spin motion-reduce:hidden pointer-events-none absolute -inset-1 rounded-md border border-dashed border-[var(--accent-blue)]/25 opacity-60 transition-opacity group-hover:opacity-100" />
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5 text-[var(--accent-blue)] transition-transform duration-300 group-hover:scale-105"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="8"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeOpacity="0.6"
                />
                <path
                  d="M12 4L14.8 11.2L20 12L14.8 12.8L12 20L9.2 12.8L4 12L9.2 11.2L12 4Z"
                  stroke="#A855F7"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
                <circle cx="12" cy="12" r="1.7" fill="#F97316" />
              </svg>
            </span>
            <span className="flex flex-col leading-none">
              <span className="whitespace-nowrap font-display text-sm font-bold tracking-[0.08em] text-[var(--text-primary)] sm:text-base">
                {SITE_INFO.name}
              </span>
              <span className="mt-1 whitespace-nowrap font-mono text-[10px] tracking-[0.18em] text-[var(--text-secondary)] xl:tracking-[0.22em]">
                {SITE_INFO.institution} {"//"} {SITE_INFO.theme}
              </span>
            </span>
          </Link>

          {/* Desktop Section Navigation */}
          <nav
            aria-label="Primary section navigation"
            className="hidden items-center gap-0.5 lg:flex xl:gap-1"
          >
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isActive = isHome && activeSection === item.id;
              const targetHref = isHome ? item.href : `/${item.href}`;

              return (
                <Link
                  key={item.id}
                  href={targetHref}
                  onClick={(e) => handleSectionSelect(e, item.id, item.href)}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "focus-ring-nebula group relative inline-flex min-h-11 min-w-11 items-center justify-center whitespace-nowrap rounded-md px-2.5 py-2.5 text-xs font-medium tracking-wide transition-colors duration-200 xl:px-3 xl:text-sm",
                    isActive
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  <span className="relative z-10">{item.label}</span>
                  {!isActive && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-2.5 bottom-2 h-px origin-left scale-x-0 bg-gradient-to-r from-[var(--accent-blue)]/80 via-[var(--accent-violet)]/80 to-transparent opacity-0 transition-all duration-200 group-hover:scale-x-100 group-hover:opacity-100"
                    />
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      transition={NAVBAR_INDICATOR_SPRING}
                      className="absolute inset-x-0 inset-y-1 -z-0 rounded-md border border-[var(--border-nebula)]/60 bg-[var(--accent-purple)]/16 shadow-[0_0_16px_rgba(168,85,247,0.22)]"
                      aria-hidden="true"
                    >
                      <span className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-gradient-to-r from-[var(--accent-blue)] via-[var(--accent-violet)] to-[var(--accent-magenta)]" />
                    </motion.span>
                  )}
                </Link>
              );
            })}

            {/* Universe Dropdown for Secondary Sections */}
            <div ref={universeMenuRef} className="relative">
              <button
                type="button"
                onClick={(e) => {
                  if (e.detail > 0) e.currentTarget.blur();
                  setUniverseOpen((prev) => !prev);
                }}
                aria-expanded={universeOpen}
                aria-controls="desktop-universe-menu"
                className={cn(
                  "focus-ring-nebula relative inline-flex min-h-11 min-w-11 items-center justify-center gap-1 whitespace-nowrap rounded-md px-2.5 py-2.5 text-xs font-medium tracking-wide transition-colors duration-200 xl:px-3 xl:text-sm",
                  isUniverseSectionActive
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-white/[0.06] hover:text-white",
                )}
              >
                <span className="relative z-10">Universe</span>
                <ChevronDown
                  className={cn(
                    "relative z-10 h-3.5 w-3.5 transition-transform duration-200",
                    universeOpen && "rotate-180",
                  )}
                  aria-hidden="true"
                />
                {isUniverseSectionActive && (
                  <motion.span
                    layoutId="navbar-active-indicator"
                    transition={NAVBAR_INDICATOR_SPRING}
                    className="absolute inset-x-0 inset-y-1 -z-0 rounded-md border border-[var(--border-nebula)]/60 bg-[var(--accent-purple)]/16 shadow-[0_0_16px_rgba(168,85,247,0.22)]"
                    aria-hidden="true"
                  >
                    <span className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-gradient-to-r from-[var(--accent-blue)] via-[var(--accent-violet)] to-[var(--accent-magenta)]" />
                  </motion.span>
                )}
              </button>

              <AnimatePresence>
                {universeOpen && (
                  <motion.div
                    id="desktop-universe-menu"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 top-12 z-50 w-44 rounded-xl border border-[var(--border-subtle)] bg-[#070B18]/96 p-1.5 shadow-2xl backdrop-blur-xl"
                  >
                    <ul className="space-y-1">
                      {UNIVERSE_NAV_ITEMS.map((item) => {
                        const isItemActive = isHome && activeSection === item.id;
                        const targetHref = isHome ? item.href : `/${item.href}`;
                        return (
                          <li key={item.id}>
                            <Link
                              href={targetHref}
                              onClick={(e) =>
                                handleSectionSelect(e, item.id, item.href)
                              }
                              aria-current={isItemActive ? "location" : undefined}
                              className={cn(
                                "focus-ring-nebula flex min-h-11 items-center justify-between rounded-lg px-3 py-2.5 text-xs font-medium transition-colors",
                                isItemActive
                                  ? "bg-[var(--accent-purple)]/20 text-white"
                                  : "text-[var(--text-secondary)] hover:bg-white/[0.05] hover:text-white",
                              )}
                            >
                              <span>{item.label}</span>
                              {isItemActive && (
                                <span
                                  className="h-1.5 w-1.5 rounded-full bg-[var(--accent-blue)]"
                                  aria-hidden="true"
                                />
                              )}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* CTA Hierarchy, Discovery Indicator & Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <div ref={discoveryMenuRef} className="relative hidden xl:block">
              <button
                type="button"
                onClick={(e) => {
                  if (e.detail > 0) e.currentTarget.blur();
                  setDiscoveryOpen((prev) => !prev);
                }}
                aria-expanded={discoveryOpen}
                aria-label={`Session discoveries: ${exploredEventIds.length} of ${totalEventsCount} stars explored`}
                className="focus-ring-nebula inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-[var(--border-subtle)]/80 bg-[#070B18]/70 px-3 py-2 font-mono text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-blue)]/50 hover:text-[var(--text-primary)]"
              >
                <Sparkles
                  className="h-3 w-3 text-[var(--accent-blue)]"
                  aria-hidden="true"
                />
                <span>
                  {exploredEventIds.length}/{totalEventsCount}
                </span>
              </button>

              {discoveryOpen && (
                <div
                  role="dialog"
                  aria-label="Cosmic Discovery Ledger"
                  className="absolute right-0 top-12 z-50 w-80 rounded-xl border border-[var(--border-subtle)] bg-[#070B18]/97 p-4 shadow-2xl backdrop-blur-xl"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--accent-blue)]">
                      Universe Telemetry
                    </p>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[var(--accent-violet)]">
                      {environmentLabel}
                    </span>
                  </div>

                  <div className="mt-2.5 grid grid-cols-2 gap-2 rounded-lg border border-white/[0.06] bg-[#05070E]/75 p-2.5 text-xs">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-muted)]">
                        Portals
                      </p>
                      <p className="font-mono text-sm font-semibold text-white">
                        {exploredEventIds.length}/{totalEventsCount}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-wider text-[var(--text-muted)]">
                        Discoveries
                      </p>
                      <p className="font-mono text-sm font-semibold text-[var(--accent-violet)]">
                        {discoveredSecrets.length}/{DISCOVERY_CATALOG.length}
                      </p>
                    </div>
                  </div>

                  <ul className="mt-3 max-h-56 space-y-1.5 overflow-y-auto pr-1">
                    {DISCOVERY_CATALOG.map((entry) => {
                      const unlocked = discoveredSecrets.includes(entry.id);
                      return (
                        <li
                          key={entry.id}
                          className="rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="font-mono text-[10px] font-semibold uppercase tracking-wider"
                              style={{
                                color: unlocked ? entry.accentColor : "var(--text-secondary)",
                              }}
                            >
                              {unlocked ? entry.title : `Locked · Tier ${entry.tier}`}
                            </span>
                            <span className="font-mono text-[9px] uppercase text-[var(--text-muted)]">
                              {entry.tierLabel}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-secondary)]">
                            {unlocked ? entry.unlockedDetail : `Clue: ${entry.clue}`}
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            <Link
              href={isHome ? "#events" : "/#events"}
              onClick={(e) => handleSectionSelect(e, "events", "#events")}
              className="focus-ring-nebula hidden min-h-11 min-w-11 items-center justify-center whitespace-nowrap rounded-md border border-[var(--border-subtle)]/80 bg-[#070B18]/70 px-3.5 py-2 text-xs font-medium tracking-wide text-[var(--text-secondary)] transition-all hover:border-[var(--accent-blue)]/50 hover:text-[var(--text-primary)] active:scale-[0.98] xl:inline-flex"
            >
              All Events
            </Link>

            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={(e) => {
                  if (e.detail > 0) e.currentTarget.blur();
                  setRegisterNoticeVisible((prev) => !prev);
                }}
                aria-expanded={registerNoticeVisible}
                aria-describedby="nav-register-status"
                className="focus-ring-nebula inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-md border border-[var(--accent-orange)]/45 bg-[var(--accent-orange)]/10 px-3.5 py-2 text-xs font-semibold tracking-wide text-[var(--text-primary)] transition-all hover:border-[var(--accent-orange)]/80 hover:bg-[var(--accent-orange)]/18 active:scale-[0.98]"
              >
                <Lock
                  className="h-3.5 w-3.5 text-[var(--accent-orange)]"
                  aria-hidden="true"
                />
                <span>Register</span>
                <span className="font-mono text-[10px] uppercase text-[var(--accent-orange)]">
                  Soon
                </span>
              </button>

              {registerNoticeVisible && (
                <div
                  id="nav-register-status"
                  role="status"
                  aria-live="polite"
                  className="absolute right-0 top-12 z-50 w-72 rounded-lg border border-[var(--border-subtle)] bg-[#070B18]/96 p-3.5 shadow-2xl backdrop-blur-xl"
                >
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--accent-orange)]">
                    Registration Unavailable
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {SITE_INFO.registrationNotice}
                  </p>
                </div>
              )}
            </div>

            <button
              ref={mobileTriggerRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label="Open navigation menu"
              className="focus-ring-nebula inline-flex h-11 w-11 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-navy)] text-[var(--text-primary)] transition-colors hover:border-[var(--border-nebula)] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
        {/* Zero-Re-Render GPU Scroll Horizon Progress Indicator */}
        <div
          ref={scrollBarRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] w-full origin-left scale-x-0 bg-gradient-to-r from-[var(--accent-blue)] via-[var(--accent-violet)] to-[var(--accent-orange)] opacity-85 will-change-transform motion-reduce:hidden"
        />
      </header>

      <MobileNav
        isOpen={mobileOpen}
        isHome={isHome}
        activeSection={activeSection}
        exploredCount={exploredEventIds.length}
        totalEventsCount={totalEventsCount}
        secretsCount={discoveredSecrets.length}
        returnFocusRef={mobileTriggerRef}
        onClose={() => setMobileOpen(false)}
        onSectionSelect={handleSectionSelect}
      />
    </>
  );
}
