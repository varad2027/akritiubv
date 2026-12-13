"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Lock, Menu, Orbit, ArrowUpRight } from "lucide-react";
import { useMissionGate } from "@/components/launch-gate/MissionGateContext";
import { MobileNav } from "@/components/layout/MobileNav";
import { CosmicCommandModal } from "@/components/navigation/CosmicCommandModal";
import {
  ExploreUniverseHub,
  OPEN_UNIVERSE_HUB_EVENT,
} from "@/components/navigation/ExploreUniverseHub";
import { FESTIVAL_CONFIG } from "@/data/festival";
import { NAVBAR_INDICATOR_SPRING } from "@/lib/motion";
import {
  OPEN_COMMAND_PALETTE_EVENT,
  PRIMARY_NAV_ITEMS,
  SITE_INFO,
} from "@/lib/navigation";
import { cn } from "@/lib/utils";

function isDestinationActive(pathname: string, href: string): boolean {
  if (href.includes("#")) return false;
  if (href === "/") return pathname === "/";
  if (href === "/events") {
    return pathname === "/events" || pathname.startsWith("/events/");
  }
  return pathname === href;
}

/**
 * Global sticky Navigation bar:
 * - Clean 5-destination primary nav (`Home`, `Events`, `Experiences`, `Universe`, `Contact`)
 * - Single dedicated `Explore Universe` star-map launcher without redundant chrome
 * - Honest `Register (Soon)` unavailable notice & GPU scroll horizon line
 * - Global `Ctrl+K` / `Cmd+K` shortcut listener for CosmicCommandModal
 */
export function Navbar() {
  const pathname = usePathname();
  const { isAccessGranted } = useMissionGate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [hubOpen, setHubOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [registerNoticeVisible, setRegisterNoticeVisible] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const registerMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const hubTriggerRef = useRef<HTMLButtonElement | null>(null);
  const scrollBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let rafId = 0;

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
    };

    const scheduleSync = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(syncScrollState);
    };

    syncScrollState();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
    };
  }, [pathname]);

  useEffect(() => {
    const handleOpenHub = () => {
      if (!isAccessGranted) return;
      setMobileOpen(false);
      setCommandOpen(false);
      setRegisterNoticeVisible(false);
      setHubOpen(true);
    };

    const handleOpenCommand = () => {
      if (!isAccessGranted) return;
      setMobileOpen(false);
      setHubOpen(false);
      setRegisterNoticeVisible(false);
      setCommandOpen(true);
    };

    const handleGlobalShortcut = (e: KeyboardEvent) => {
      if (!isAccessGranted) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMobileOpen(false);
        setHubOpen(false);
        setRegisterNoticeVisible(false);
        setCommandOpen((prev) => !prev);
      }
    };

    window.addEventListener(OPEN_UNIVERSE_HUB_EVENT, handleOpenHub);
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, handleOpenCommand);
    window.addEventListener("keydown", handleGlobalShortcut);
    return () => {
      window.removeEventListener(OPEN_UNIVERSE_HUB_EVENT, handleOpenHub);
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, handleOpenCommand);
      window.removeEventListener("keydown", handleGlobalShortcut);
    };
  }, [isAccessGranted]);

  useEffect(() => {
    if (!registerNoticeVisible) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setRegisterNoticeVisible(false);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (
        registerMenuRef.current &&
        !registerMenuRef.current.contains(event.target as Node)
      ) {
        setRegisterNoticeVisible(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handlePointerDown);
    };
  }, [registerNoticeVisible]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-colors duration-300",
          scrolled
            ? "border-[var(--border-subtle)] bg-[#05070E]/92 backdrop-blur-md"
            : "border-white/[0.06] bg-[#05070E]/68 backdrop-blur-sm",
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-3 sm:gap-5 sm:px-6 lg:px-8">
          {/* Festival Identity Mark */}
          <Link
            href="/"
            className="focus-ring-nebula group flex min-h-11 shrink-0 items-center gap-2.5 rounded-md py-1 sm:gap-3"
            aria-label={`${SITE_INFO.name} — ${SITE_INFO.theme} (${SITE_INFO.institution})`}
          >
            <span
              className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/[0.1] bg-[#080D1C] transition-colors duration-200 group-hover:border-[var(--accent-blue)]/45"
              aria-hidden="true"
            >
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
              <span className="mt-1 whitespace-nowrap font-mono text-[9px] tracking-[0.14em] text-[var(--text-secondary)] sm:text-[10px] sm:tracking-[0.18em]">
                <span className="hidden min-[420px]:inline">
                  {SITE_INFO.institution} {"// "}
                </span>
                {SITE_INFO.theme}
              </span>
            </span>
          </Link>

          {/* Desktop 5-Destination Primary Navigation */}
          <nav
            aria-label="Primary site navigation"
            className="hidden items-center gap-1 lg:flex xl:gap-1.5"
          >
            {PRIMARY_NAV_ITEMS.map((item) => {
              const isActive = isDestinationActive(pathname, item.href);

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    if (e.detail > 0) e.currentTarget.blur();
                  }}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "focus-ring-nebula group relative inline-flex min-h-11 min-w-11 items-center justify-center whitespace-nowrap rounded-md px-2.5 py-2.5 text-sm font-medium tracking-wide transition-colors duration-200 xl:px-3.5",
                    isActive
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:text-white active:scale-[0.98]",
                  )}
                >
                  <span className="relative z-10">{item.label}</span>
                  {!isActive && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-3.5 bottom-2 h-px origin-left scale-x-0 bg-gradient-to-r from-[var(--accent-blue)]/80 via-[var(--accent-violet)]/80 to-transparent opacity-0 transition-all duration-200 group-hover:scale-x-100 group-hover:opacity-100"
                    />
                  )}
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      transition={NAVBAR_INDICATOR_SPRING}
                      className="absolute inset-x-1 inset-y-1.5 -z-0 rounded-md bg-white/[0.05]"
                      aria-hidden="true"
                    >
                      <span className="absolute inset-x-2.5 -bottom-px h-[2px] rounded-full bg-gradient-to-r from-[var(--accent-blue)] via-[var(--accent-violet)] to-[var(--accent-magenta)]" />
                    </motion.span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Restrained Header Actions: Explore Universe + Honest Register Status + Mobile Menu */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <button
              ref={hubTriggerRef}
              type="button"
              onClick={() => {
                setRegisterNoticeVisible(false);
                setCommandOpen(false);
                setHubOpen(true);
              }}
              aria-expanded={hubOpen}
              aria-controls="explore-universe-hub"
              aria-label="Explore Universe interactive cosmic map"
              className="focus-ring-nebula inline-flex min-h-11 min-w-11 items-center gap-2 whitespace-nowrap rounded-full border border-white/[0.14] bg-[#080C18]/75 px-3 py-2 text-xs font-medium tracking-wide text-[var(--text-primary)] transition-all hover:border-[var(--accent-blue)]/60 hover:bg-[#0D1428] active:scale-[0.98] sm:px-4 cursor-pointer"
            >
              <Orbit
                className="h-3.5 w-3.5 shrink-0 text-[var(--accent-blue)]"
                aria-hidden="true"
              />
              <span className="sm:hidden">Explore</span>
              <span className="hidden sm:inline">Explore Universe</span>
            </button>

            <div ref={registerMenuRef} className="relative hidden sm:block">
              {FESTIVAL_CONFIG.registration.state === "open" &&
              FESTIVAL_CONFIG.registration.portalUrl ? (
                <a
                  href={FESTIVAL_CONFIG.registration.portalUrl}
                  target={
                    FESTIVAL_CONFIG.registration.portalUrl.startsWith("/")
                      ? undefined
                      : "_blank"
                  }
                  rel={
                    FESTIVAL_CONFIG.registration.portalUrl.startsWith("/")
                      ? undefined
                      : "noopener noreferrer"
                  }
                  className="focus-ring-nebula inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--accent-orange)]/60 bg-[var(--accent-orange)]/15 px-4 py-2 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[var(--accent-orange)]/25 active:scale-[0.98]"
                >
                  <span>{FESTIVAL_CONFIG.registration.ctaLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--accent-orange)]" aria-hidden="true" />
                </a>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      if (e.detail > 0) e.currentTarget.blur();
                      setRegisterNoticeVisible((prev) => !prev);
                    }}
                    aria-expanded={registerNoticeVisible}
                    aria-describedby="nav-register-status"
                    className="focus-ring-nebula inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/[0.12] bg-[#080C18]/60 px-3.5 py-2 text-xs font-medium tracking-wide text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-orange)]/45 hover:text-white active:scale-[0.98] cursor-pointer"
                  >
                    <Lock
                      className="h-3.5 w-3.5 text-[var(--accent-orange)]/85"
                      aria-hidden="true"
                    />
                    <span>{FESTIVAL_CONFIG.registration.ctaLabel}</span>
                    <span className="font-mono text-[9.5px] uppercase tracking-wider text-[var(--accent-orange)]/90">
                      {FESTIVAL_CONFIG.registration.state === "closed"
                        ? "Closed"
                        : FESTIVAL_CONFIG.registration.badgeLabel}
                    </span>
                  </button>

                  {registerNoticeVisible && (
                    <div
                      id="nav-register-status"
                      role="status"
                      aria-live="polite"
                      className="absolute right-0 top-12 z-50 w-72 rounded-xl border border-[var(--border-subtle)] bg-[#070B18]/97 p-3.5 shadow-2xl backdrop-blur-xl"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--accent-orange)]">
                        {FESTIVAL_CONFIG.registration.state === "closed"
                          ? "Registration Closed"
                          : FESTIVAL_CONFIG.registration.noticeTitle}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {FESTIVAL_CONFIG.registration.notice}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>

            <button
              ref={mobileTriggerRef}
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label="Open navigation menu"
              className="focus-ring-nebula inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.12] bg-[#080C18]/75 text-[var(--text-primary)] transition-colors hover:border-[var(--border-nebula)] lg:hidden"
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
        pathname={pathname}
        returnFocusRef={mobileTriggerRef}
        onClose={() => setMobileOpen(false)}
        onOpenExploreHub={() => {
          setMobileOpen(false);
          setHubOpen(true);
        }}
      />

      <ExploreUniverseHub
        isOpen={hubOpen}
        onClose={() => setHubOpen(false)}
        returnFocusRef={hubTriggerRef}
      />

      <CosmicCommandModal
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
      />
    </>
  );
}
