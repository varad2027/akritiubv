"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  Orbit,
  RotateCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { CONFIRMED_EVENTS } from "@/data/events";
import {
  COSMIC_EASE,
  REPLAY_INTRO_EVENT,
  REPLAY_LAUNCH_EVENT,
} from "@/lib/motion";
import {
  COMMAND_SECTION_ITEMS,
  COSMIC_DESTINATIONS,
  OPEN_UNIVERSE_HUB_EVENT,
} from "@/lib/navigation";
import { lockDocumentScroll } from "@/lib/scrollLock";
import { cn } from "@/lib/utils";

interface CosmicCommandModalProps {
  isOpen: boolean;
  onClose: () => void;
  returnFocusRef?: React.RefObject<HTMLElement | null>;
}

interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  group: "Destination" | "Sector" | "Event" | "Cosmic Action" | "Hidden Cipher";
  accentColor: string;
  keywords: string;
  href?: string;
  action?: () => void;
}

const EMPTY_SUBSCRIBE = () => () => {};

/**
 * Keyboard-first Cosmic Command Interface (`Ctrl+K` / `Cmd+K`):
 * Search destinations, page sectors, all 8 confirmed events, quick actions,
 * and hidden Nebula Trajectory ciphers.
 */
export function CosmicCommandModal({
  isOpen,
  onClose,
  returnFocusRef,
}: CosmicCommandModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const { navigateWithWarp } = usePageTransition();
  const { emitCosmicPulse, recordSecretDiscovery, triggerSpecialTransition } =
    useUniverse();

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const isClient = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false,
  );

  const inputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const prevFocusedRef = useRef<HTMLElement | null>(null);

  const handleClose = () => {
    setQuery("");
    setActiveIndex(0);
    onClose();
  };

  const allItems = useMemo<CommandItem[]>(() => {
    const destItems: CommandItem[] = COSMIC_DESTINATIONS.map((d) => ({
      id: `dest-${d.id}`,
      title: d.label,
      subtitle: `${d.cosmicName} — ${d.description}`,
      group: "Destination",
      accentColor: d.accentColor,
      keywords: `${d.label} ${d.cosmicName} ${d.subSectors.join(" ")}`,
      href: d.href,
    }));

    const sectionItems: CommandItem[] = COMMAND_SECTION_ITEMS.map((s) => ({
      id: s.id,
      title: s.label,
      subtitle: s.description,
      group: "Sector",
      accentColor: s.accentColor,
      keywords: `${s.label} ${s.keywords}`,
      href: s.href,
    }));

    const eventItems: CommandItem[] = CONFIRMED_EVENTS.map((evt) => ({
      id: `evt-${evt.id}`,
      title: evt.name,
      subtitle: `${evt.code} · Event Detail Route`,
      group: "Event",
      accentColor: evt.constellationPosition.accentColor,
      keywords: `${evt.name} ${evt.code} event ${evt.slug}`,
      href: `/events/${evt.slug}`,
    }));

    const actionItems: CommandItem[] = [
      {
        id: "act-hub",
        title: "Open Explore Universe Hub",
        subtitle: "Interactive spatial star map across all five destinations",
        group: "Cosmic Action",
        accentColor: "#38BDF8",
        keywords: "explore universe hub map orbital spatial",
        action: () => {
          window.dispatchEvent(new Event(OPEN_UNIVERSE_HUB_EVENT));
        },
      },
      {
        id: "act-launch-replay",
        title: "Replay Mission Genesis Launch",
        subtitle: "Return to Launchpad and ignite AKRITI-IV thrusters",
        group: "Cosmic Action",
        accentColor: "#38BDF8",
        keywords: "replay launch spacecraft rocket ignition pad",
        action: () => {
          if (window.location.pathname !== "/") {
            navigateWithWarp("/");
            window.setTimeout(() => {
              window.dispatchEvent(new Event(REPLAY_LAUNCH_EVENT));
            }, 350);
          } else {
            window.dispatchEvent(new Event(REPLAY_LAUNCH_EVENT));
          }
        },
      },
      {
        id: "act-replay",
        title: "Replay Supernova Introduction",
        subtitle: "Re-experience the 5-phase Supernova Ignition on Home",
        group: "Cosmic Action",
        accentColor: "#F97316",
        keywords: "replay supernova intro animation ignition",
        action: () => {
          if (window.location.pathname !== "/") {
            navigateWithWarp("/");
            window.setTimeout(() => {
              window.dispatchEvent(new Event(REPLAY_INTRO_EVENT));
            }, 350);
          } else {
            window.dispatchEvent(new Event(REPLAY_INTRO_EVENT));
          }
        },
      },
    ];

    const normalized = query.trim().toLowerCase();
    const cipherUnlocked =
      normalized.includes("genesis") ||
      normalized.includes("cipher") ||
      normalized.includes("nebula");

    if (cipherUnlocked) {
      actionItems.unshift({
        id: "secret-cipher",
        title: "Activate Nebula Trajectory Cipher",
        subtitle: "Hidden Command: Emit cosmic harmonic convergence across sector coordinates",
        group: "Hidden Cipher",
        accentColor: "#22D3EE",
        keywords: "genesis cipher nebula secret",
        action: () => {
          emitCosmicPulse({
            originX: 0.5,
            originY: 0.4,
            accentColor: "#22D3EE",
            kind: "supernova-pulse",
          });
          triggerSpecialTransition({
            style: "stellar-ignition",
            accentColor: "#22D3EE",
            secondaryColor: "#A855F7",
            durationMs: 680,
          });
          recordSecretDiscovery(
            "hidden-trajectory-cipher",
            "Nebula Trajectory Cipher",
            "Decoded secret command frequency inside the AKRITI Command Interface.",
            "#22D3EE",
          );
        },
      });
    }

    return [...destItems, ...actionItems, ...eventItems, ...sectionItems];
  }, [emitCosmicPulse, navigateWithWarp, query, recordSecretDiscovery, triggerSpecialTransition]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 16);
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    );
  }, [allItems, query]);

  useEffect(() => {
    if (!isOpen) return;

    const triggerEl = returnFocusRef?.current ?? null;
    prevFocusedRef.current = document.activeElement as HTMLElement | null;
    const unlockScroll = lockDocumentScroll();
    const focusTimer = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setQuery("");
        setActiveIndex(0);
        onClose();
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredItems.length > 0 ? (prev + 1) % filteredItems.length : 0,
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredItems.length > 0
            ? (prev - 1 + filteredItems.length) % filteredItems.length
            : 0,
        );
      } else if (e.key === "Enter") {
        const selected = filteredItems[activeIndex];
        if (selected) {
          e.preventDefault();
          setQuery("");
          setActiveIndex(0);
          onClose();
          if (selected.action) {
            selected.action();
          } else if (selected.href) {
            navigateWithWarp(selected.href, { accentColor: selected.accentColor });
          }
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      unlockScroll();
      window.requestAnimationFrame(() => {
        (triggerEl ?? prevFocusedRef.current)?.focus();
      });
    };
  }, [activeIndex, filteredItems, isOpen, navigateWithWarp, onClose, returnFocusRef]);

  const executeItem = (item: CommandItem) => {
    handleClose();
    if (item.action) {
      item.action();
    } else if (item.href) {
      navigateWithWarp(item.href, { accentColor: item.accentColor });
    }
  };

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          ref={dialogRef}
          id="cosmic-command-palette"
          role="dialog"
          aria-modal="true"
          aria-label="Cosmic Command Navigation"
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[10vh] sm:px-6 sm:pt-[14vh]"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={handleClose}
            className="fixed inset-0 bg-[#03050B]/82 backdrop-blur-md"
            aria-hidden="true"
          />

          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: COSMIC_EASE }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--border-nebula)]/60 bg-[#070B18]/98 shadow-2xl backdrop-blur-2xl"
          >
            {/* Command Input */}
            <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
              <Search className="h-4 w-4 shrink-0 text-[var(--accent-blue)]" aria-hidden="true" />
              <label htmlFor="cosmic-command-input" className="sr-only">
                Search AKRITI destinations, sectors, and events
              </label>
              <input
                ref={inputRef}
                id="cosmic-command-input"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Jump to Home, Events, Experiences, any of 8 events, or type 'genesis'..."
                autoComplete="off"
                className="min-h-11 flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close command palette"
                className="focus-ring-nebula inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Results List */}
            <div
              data-modal-scroll="true"
              className="max-h-[58vh] overflow-y-auto overscroll-contain p-2.5"
            >
              {filteredItems.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">
                    No matching star coordinate found
                  </p>
                </div>
              ) : (
                <ul role="listbox" aria-label="Navigation results" className="space-y-1">
                  {filteredItems.map((item, idx) => {
                    const selected = idx === activeIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={selected}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => executeItem(item)}
                          className={cn(
                            "focus-ring-nebula flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors",
                            selected
                              ? "border border-[var(--border-nebula)]/65 bg-[var(--accent-purple)]/18 text-white"
                              : "border border-transparent text-[var(--text-secondary)] hover:bg-white/[0.04] hover:text-white",
                          )}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#04060D]"
                              style={{ color: item.accentColor }}
                            >
                              {item.group === "Event" ? (
                                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : item.id === "act-hub" ? (
                                <Orbit className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : item.id === "act-replay" ? (
                                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                                {item.title}
                              </p>
                              <p className="truncate font-mono text-[11px] text-[var(--text-muted)]">
                                {item.subtitle}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <span
                              className="hidden rounded border border-white/10 bg-[#04060D] px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider sm:inline-block"
                              style={{ color: item.accentColor }}
                            >
                              {item.group}
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Hints */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[#04060D]/80 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
              <span>Arrows to navigate · Enter to warp</span>
              <span>Esc to close · Ctrl+K</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
