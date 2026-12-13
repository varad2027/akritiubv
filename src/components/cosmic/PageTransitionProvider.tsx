"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSafeReducedMotion } from "@/components/motion/CosmicReveal";
import {
  CosmicTransitionOverlay,
  type ActiveOverlayBurst,
} from "@/components/cosmic/CosmicTransitionOverlay";
import {
  SPECIAL_TRANSITION_EVENT,
  type SpecialTransitionEventDetail,
} from "@/components/cosmic/UniverseContext";
import { CONFIRMED_EVENTS } from "@/data/events";
import { COSMIC_DESTINATIONS, LEGACY_HASH_TO_ROUTE } from "@/lib/navigation";
import {
  COSMIC_WARP_EVENT,
  INTRO_COMPLETE_EVENT,
  ROUTE_OUTGOING_DELAYS_MS,
  ROUTE_WARP_DURATIONS,
  type CosmicWarpEventDetail,
  type RouteTransitionMode,
  type RouteTransitionPhase,
  type TransitionStyle,
} from "@/lib/motion";

const DIMENSIONAL_SECTION_IDS = new Set([
  "star-birth",
  "home-highlights",
  "constellation",
  "schedule",
  "workshops",
  "sponsors",
  "gallery",
  "team",
  "about",
  "contact",
  "horizon",
]);

interface PendingNavIntent {
  targetPath: string;
  targetHash: string;
  mode: Exclude<RouteTransitionMode, "idle">;
  style: TransitionStyle;
  accentColor: string;
  secondaryColor: string;
  originX: number;
  originY: number;
  directionSign: -1 | 1;
}

interface PageTransitionContextValue {
  pathname: string;
  transitionMode: RouteTransitionMode;
  transitionPhase: RouteTransitionPhase;
  transitionAccent: string;
  transitionDirection: -1 | 1;
  triggerSectionCue: (sectionId: string) => void;
  navigateWithWarp: (
    href: string,
    options?: {
      originX?: number;
      originY?: number;
      accentColor?: string;
      secondaryColor?: string;
    },
  ) => void;
}

const PageTransitionContext = createContext<PageTransitionContextValue>({
  pathname: "/",
  transitionMode: "idle",
  transitionPhase: "idle",
  transitionAccent: "#38BDF8",
  transitionDirection: 1,
  triggerSectionCue: () => {},
  navigateWithWarp: () => {},
});

function isEventPath(path: string): boolean {
  return path.startsWith("/events/");
}

function resolveSectionAccent(sectionId: string): {
  accentColor: string;
  secondaryColor: string;
} {
  switch (sectionId) {
    case "star-birth":
      return { accentColor: "#38BDF8", secondaryColor: "#F97316" };
    case "workshops":
      return { accentColor: "#22D3EE", secondaryColor: "#7C3AED" };
    case "sponsors":
      return { accentColor: "#38BDF8", secondaryColor: "#A855F7" };
    case "gallery":
      return { accentColor: "#E879F9", secondaryColor: "#7C3AED" };
    case "team":
      return { accentColor: "#A855F7", secondaryColor: "#38BDF8" };
    case "about":
      return { accentColor: "#F97316", secondaryColor: "#A855F7" };
    default:
      return { accentColor: "#7C3AED", secondaryColor: "#38BDF8" };
  }
}

function classifyRouteTransition(
  prevPath: string,
  nextPath: string,
  nextHash?: string,
): Exclude<RouteTransitionMode, "idle"> {
  if (!isEventPath(prevPath) && isEventPath(nextPath)) {
    return "to-event";
  }
  if (isEventPath(prevPath) && isEventPath(nextPath)) {
    return "between-events";
  }
  if (nextPath === "/events") {
    return "to-events";
  }
  if (nextPath === "/experiences") {
    return "to-experiences";
  }
  if (nextPath === "/universe") {
    return "to-universe";
  }
  if (nextPath === "/contact") {
    return "to-contact";
  }
  const cleanHash = nextHash?.replace(/^#/, "") ?? "";
  if (nextPath === prevPath && DIMENSIONAL_SECTION_IDS.has(cleanHash)) {
    return "to-section";
  }
  return "to-home";
}

function resolveTransitionStyle(
  mode: Exclude<RouteTransitionMode, "idle">,
  prevPath: string,
  directionSign: -1 | 1,
): TransitionStyle {
  if (mode === "to-events") return "constellation-ignite";
  if (mode === "to-experiences") return "research-portal";
  if (mode === "to-universe") return "orbital-convergence";
  if (mode === "to-contact") return "beacon-pulse";
  if (mode === "to-event") return "portal-activation";
  if (mode === "between-events") {
    return directionSign === -1 ? "spatial-folding" : "wormhole-traversal";
  }
  if (mode === "to-section") return "dimensional-displacement";
  return isEventPath(prevPath) ? "gravitational-collapse" : "gravitational-collapse";
}

function resolveRouteColors(path: string): {
  accentColor: string;
  secondaryColor: string;
  index: number;
} {
  if (isEventPath(path)) {
    const slug = path.replace("/events/", "").split("/")[0];
    const index = CONFIRMED_EVENTS.findIndex((evt) => evt.slug === slug);
    const matched = index >= 0 ? CONFIRMED_EVENTS[index] : undefined;
    return {
      accentColor: matched?.constellationPosition.accentColor ?? "#38BDF8",
      secondaryColor: matched?.visualIdentity.secondaryColor ?? "#7C3AED",
      index,
    };
  }
  const dest = COSMIC_DESTINATIONS.find((d) => d.href === path);
  if (dest) {
    return {
      accentColor: dest.accentColor,
      secondaryColor: dest.secondaryColor,
      index: -1,
    };
  }
  return { accentColor: "#F97316", secondaryColor: "#A855F7", index: -1 };
}

function markSectionArrived(sectionEl: HTMLElement | null) {
  if (!sectionEl) return;
  const dist = Math.abs(sectionEl.getBoundingClientRect().top);
  // Time the visual arrival flare so long smooth scrolls don't miss the highlight
  const delayMs = dist > 450 ? Math.min(440, Math.round(dist * 0.085)) : 0;

  window.setTimeout(() => {
    if (!sectionEl.isConnected) return;
    sectionEl.removeAttribute("data-cosmic-arrived");
    void sectionEl.offsetWidth;
    sectionEl.setAttribute("data-cosmic-arrived", "true");
    window.setTimeout(() => {
      if (sectionEl.isConnected) {
        sectionEl.removeAttribute("data-cosmic-arrived");
      }
    }, 940);
  }, delayMs);
}

function illuminateSourceElement(anchor: HTMLElement) {
  const sourceEl =
    (anchor.closest(".akriti-warp-source") as HTMLElement | null) ?? anchor;
  sourceEl.classList.remove("akriti-nav-illuminated");
  window.requestAnimationFrame(() => {
    if (!sourceEl.isConnected) return;
    sourceEl.classList.add("akriti-nav-illuminated");
    window.setTimeout(() => {
      sourceEl.classList.remove("akriti-nav-illuminated");
    }, 360);
  });
}

function clampOriginCoord(value: number): number {
  return Math.max(0.14, Math.min(0.86, value));
}

/**
 * Coordinates persistent AKRITI 4.0 Cosmic Warp navigation across App Router routes
 * (Links, router navigation, same-page hash anchors, and browser Back/Forward)
 * with brief outgoing pre-ignition, directional overlays, fail-safe cleanup,
 * sticky header clearance, and intact native Back/Forward scroll restoration.
 */
export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useSafeReducedMotion();

  const [navState, setNavState] = useState<{
    path: string;
    mode: RouteTransitionMode;
    accentColor: string;
    directionSign: -1 | 1;
  }>({
    path: pathname,
    mode: "idle",
    accentColor: "#38BDF8",
    directionSign: 1,
  });

  const [transitionPhase, setTransitionPhase] =
    useState<RouteTransitionPhase>("idle");
  const [overlayBurst, setOverlayBurst] = useState<ActiveOverlayBurst | null>(
    null,
  );
  const [pendingIntent, setPendingIntent] = useState<PendingNavIntent | null>(
    null,
  );

  const burstCounterRef = useRef(0);
  const betweenEventsCountRef = useRef(0);
  const lastDispatchedPathRef = useRef<string>(pathname);
  const hasHandledInitialHashRef = useRef(false);
  const lastSectionCueRef = useRef<{ id: string; ts: number }>({ id: "", ts: 0 });
  const isPopStateRef = useRef(false);
  const pendingIntentRef = useRef<PendingNavIntent | null>(null);
  const pendingNavTimerRef = useRef<number | null>(null);
  const overlayClearTimerRef = useRef<number | null>(null);
  const failsafeTimerRef = useRef<number | null>(null);

  const clearScheduledTimers = useCallback(() => {
    if (pendingNavTimerRef.current !== null) {
      window.clearTimeout(pendingNavTimerRef.current);
      pendingNavTimerRef.current = null;
    }
    if (overlayClearTimerRef.current !== null) {
      window.clearTimeout(overlayClearTimerRef.current);
      overlayClearTimerRef.current = null;
    }
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
  }, []);

  const triggerSectionCue = useCallback(
    (sectionId: string) => {
      const reduced =
        Boolean(shouldReduceMotion) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      const now = performance.now();
      if (
        lastSectionCueRef.current.id === sectionId &&
        now - lastSectionCueRef.current.ts < 120
      ) {
        return;
      }
      lastSectionCueRef.current = { id: sectionId, ts: now };

      const { accentColor, secondaryColor } = resolveSectionAccent(sectionId);
      burstCounterRef.current += 1;
      const burstId = burstCounterRef.current;

      setOverlayBurst({
        id: burstId,
        mode: "to-section",
        style: "dimensional-displacement",
        phase: "entering",
        accentColor,
        secondaryColor,
        originX: 0.5,
        originY: 0.36,
        directionSign: 1,
      });

      window.dispatchEvent(
        new CustomEvent<CosmicWarpEventDetail>(COSMIC_WARP_EVENT, {
          detail: {
            mode: "to-section",
            style: "dimensional-displacement",
            phase: "entering",
            durationMs: ROUTE_WARP_DURATIONS["to-section"],
            accentColor,
            secondaryColor,
            originX: 0.5,
            originY: 0.36,
            directionSign: 1,
          },
        }),
      );

      markSectionArrived(document.getElementById(sectionId));

      if (overlayClearTimerRef.current !== null) {
        window.clearTimeout(overlayClearTimerRef.current);
      }
      overlayClearTimerRef.current = window.setTimeout(() => {
        setOverlayBurst((curr) => (curr?.id === burstId ? null : curr));
      }, ROUTE_WARP_DURATIONS["to-section"] + 60);
    },
    [shouldReduceMotion],
  );

  const triggerRouteWarp = useCallback(
    (
      targetPath: string,
      targetHash: string,
      options?: {
        originX?: number;
        originY?: number;
        accentColor?: string;
        secondaryColor?: string;
      },
    ) => {
      const currentPath = window.location.pathname;
      const reduced =
        Boolean(shouldReduceMotion) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const fullDestination = `${targetPath}${targetHash}`;

      if (targetPath === currentPath) {
        if (targetHash.length > 1) {
          const hashId = targetHash.slice(1);
          const sectionEl = document.getElementById(hashId);
          if (sectionEl) {
            sectionEl.scrollIntoView({
              behavior: reduced ? "auto" : "smooth",
              block: "start",
            });
            window.history.replaceState(null, "", targetHash);
            triggerSectionCue(hashId);
            return;
          }
        }
        window.scrollTo({ top: 0, left: 0, behavior: reduced ? "auto" : "smooth" });
        return;
      }

      const mode = classifyRouteTransition(currentPath, targetPath, targetHash);
      const outgoingDelay = ROUTE_OUTGOING_DELAYS_MS[mode];

      if (reduced || outgoingDelay <= 0) {
        router.push(fullDestination);
        return;
      }

      clearScheduledTimers();

      const originX = clampOriginCoord(options?.originX ?? 0.5);
      const originY = clampOriginCoord(options?.originY ?? 0.45);
      const targetColors = resolveRouteColors(targetPath);
      const accentColor = options?.accentColor || targetColors.accentColor;
      const secondaryColor = options?.secondaryColor || targetColors.secondaryColor;

      let directionSign: -1 | 1 = 1;
      if (mode === "between-events") {
        const prevIdx = resolveRouteColors(currentPath).index;
        betweenEventsCountRef.current += 1;
        if (
          prevIdx >= 0 &&
          targetColors.index >= 0 &&
          prevIdx !== targetColors.index
        ) {
          directionSign = targetColors.index > prevIdx ? 1 : -1;
        } else {
          directionSign = betweenEventsCountRef.current % 2 === 0 ? 1 : -1;
        }
      }

      const style = resolveTransitionStyle(mode, currentPath, directionSign);

      const nextIntent: PendingNavIntent = {
        targetPath,
        targetHash,
        mode,
        style,
        accentColor,
        secondaryColor,
        originX,
        originY,
        directionSign,
      };
      pendingIntentRef.current = nextIntent;
      setPendingIntent(nextIntent);

      burstCounterRef.current += 1;
      const outgoingBurstId = burstCounterRef.current;

      setTransitionPhase("outgoing");
      setOverlayBurst({
        id: outgoingBurstId,
        mode,
        style,
        phase: "outgoing",
        accentColor,
        secondaryColor,
        originX,
        originY,
        directionSign,
      });

      window.dispatchEvent(
        new CustomEvent<CosmicWarpEventDetail>(COSMIC_WARP_EVENT, {
          detail: {
            mode,
            style,
            phase: "outgoing",
            durationMs: outgoingDelay + 120,
            accentColor,
            secondaryColor,
            originX,
            originY,
            directionSign,
          },
        }),
      );

      pendingNavTimerRef.current = window.setTimeout(() => {
        pendingNavTimerRef.current = null;
        router.push(fullDestination);
      }, outgoingDelay);

      failsafeTimerRef.current = window.setTimeout(() => {
        failsafeTimerRef.current = null;
        pendingIntentRef.current = null;
        setPendingIntent(null);
        setTransitionPhase("idle");
        setOverlayBurst(null);
      }, outgoingDelay + 900);
    },
    [clearScheduledTimers, router, shouldReduceMotion, triggerSectionCue],
  );

  const navigateWithWarp = useCallback(
    (
      href: string,
      options?: {
        originX?: number;
        originY?: number;
        accentColor?: string;
        secondaryColor?: string;
      },
    ) => {
      try {
        const resolved = new URL(href, window.location.origin);
        triggerRouteWarp(`${resolved.pathname}${resolved.search}`, resolved.hash, options);
      } catch {
        triggerRouteWarp(href, "", options);
      }
    },
    [triggerRouteWarp],
  );

  if (navState.path !== pathname) {
    const intent = pendingIntent;
    const currentHash =
      typeof window !== "undefined" ? window.location.hash : "";
    const mode =
      intent && intent.targetPath === pathname
        ? intent.mode
        : classifyRouteTransition(navState.path, pathname, currentHash);

    const colors =
      mode === "to-section"
        ? {
            ...resolveSectionAccent(currentHash.replace(/^#/, "")),
            index: -1,
          }
        : resolveRouteColors(pathname);

    let directionSign: -1 | 1 = 1;
    if (mode === "between-events") {
      if (intent && intent.targetPath === pathname) {
        directionSign = intent.directionSign;
      } else {
        const prevIdx = resolveRouteColors(navState.path).index;
        const nextIdx = colors.index;
        if (prevIdx >= 0 && nextIdx >= 0 && prevIdx !== nextIdx) {
          directionSign = nextIdx > prevIdx ? 1 : -1;
        } else {
          directionSign = navState.directionSign === 1 ? -1 : 1;
        }
      }
    }

    setNavState({
      path: pathname,
      mode,
      accentColor: intent?.accentColor ?? colors.accentColor,
      directionSign,
    });
  }

  // Intercept clicks for smooth hash navigation + click-time outgoing warp choreography
  useEffect(() => {
    const handlePopState = () => {
      isPopStateRef.current = true;
      pendingIntentRef.current = null;
      setPendingIntent(null);
      clearScheduledTimers();
      setTransitionPhase("idle");
      setOverlayBurst(null);
    };

    const handleLinkClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as HTMLElement | null)?.closest("a[href]");
      if (!anchor || !(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.hasAttribute("download")) return;
      const targetAttr = anchor.getAttribute("target");
      if (targetAttr && targetAttr !== "_self") return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
        return;
      }

      let resolvedUrl: URL;
      try {
        resolvedUrl = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (resolvedUrl.origin !== window.location.origin) return;

      const currentPath = window.location.pathname;
      const targetPath = resolvedUrl.pathname;
      const targetHash = resolvedUrl.hash;
      const reduced =
        Boolean(shouldReduceMotion) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // 1. Same-page hash navigation on current route
      if (targetPath === currentPath && targetHash.length > 1) {
        const hashId = targetHash.slice(1);
        const sectionEl = document.getElementById(hashId);
        if (!sectionEl) return;

        event.preventDefault();
        sectionEl.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "start",
        });
        window.history.replaceState(null, "", targetHash);
        triggerSectionCue(hashId);
        return;
      }

      if (targetPath === currentPath) {
        return;
      }

      const mode = classifyRouteTransition(currentPath, targetPath, targetHash);
      const outgoingDelay = ROUTE_OUTGOING_DELAYS_MS[mode];
      if (reduced || outgoingDelay <= 0) {
        return;
      }

      event.preventDefault();
      illuminateSourceElement(anchor);

      const rect = anchor.getBoundingClientRect();
      const originX =
        rect.width > 0
          ? (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth)
          : event.clientX / Math.max(1, window.innerWidth);
      const originY =
        rect.height > 0
          ? (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight)
          : event.clientY / Math.max(1, window.innerHeight);

      const explicitAccent = anchor.getAttribute("data-warp-accent") ?? undefined;
      triggerRouteWarp(`${targetPath}${resolvedUrl.search}`, targetHash, {
        originX,
        originY,
        accentColor: explicitAccent,
      });
    };

    window.addEventListener("popstate", handlePopState);
    // Capture phase ensures outgoing warp intercepts BEFORE React <Link> triggers router.push
    document.addEventListener("click", handleLinkClick, { capture: true });
    return () => {
      window.removeEventListener("popstate", handlePopState);
      document.removeEventListener("click", handleLinkClick, { capture: true });
    };
  }, [clearScheduledTimers, shouldReduceMotion, triggerRouteWarp, triggerSectionCue]);

  // Reliable one-time initial direct-hash scroll on mount (accounts for intro curtain,
  // dynamic layout settling, and browser Back/Forward scroll restoration).
  useEffect(() => {
    if (hasHandledInitialHashRef.current) return;
    hasHandledInitialHashRef.current = true;

    const initialHash = window.location.hash;
    if (!initialHash || initialHash.length <= 1) return;

    const navEntry = performance.getEntriesByType?.("navigation")?.[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (navEntry?.type === "back_forward" && window.scrollY > 0) {
      return;
    }

    const hashId = decodeURIComponent(initialHash.slice(1));

    // Legacy homepage bookmark / deep-section hash compatibility (`/#workshops` -> `/experiences#workshops`)
    if (window.location.pathname === "/") {
      const mappedRoute = LEGACY_HASH_TO_ROUTE[hashId];
      if (mappedRoute && mappedRoute !== "/" && !document.getElementById(hashId)) {
        router.replace(mappedRoute);
        return;
      }
    }
    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;
    let verifyTimer = 0;
    let unlockObserver: MutationObserver | null = null;
    let targetPollTimer = 0;

    const cancel = () => {
      cancelled = true;
      if (raf1 !== 0) window.cancelAnimationFrame(raf1);
      if (raf2 !== 0) window.cancelAnimationFrame(raf2);
      if (verifyTimer !== 0) window.clearTimeout(verifyTimer);
      if (targetPollTimer !== 0) window.clearTimeout(targetPollTimer);
      unlockObserver?.disconnect();
      window.removeEventListener(INTRO_COMPLETE_EVENT, onIntroSettled);
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("keydown", onUserKey);
    };

    const onUserKey = (event: KeyboardEvent) => {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "PageDown" ||
        event.key === "PageUp" ||
        event.key === "Home" ||
        event.key === "End" ||
        event.key === " "
      ) {
        cancel();
      }
    };

    const isViewportScrollLocked = () => {
      const gate = document.documentElement.dataset.missionGate;
      return (
        gate === "locked" ||
        gate === "replaying" ||
        document.documentElement.hasAttribute("data-intro") ||
        document.documentElement.style.overflow === "hidden" ||
        document.body.style.overflow === "hidden"
      );
    };

    const alignToTarget = async () => {
      if (cancelled) return;
      const targetEl = document.getElementById(hashId);
      if (!targetEl) return;

      if (document.fonts?.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise<void>((resolve) => window.setTimeout(resolve, 350)),
        ]);
      }
      if (cancelled || isViewportScrollLocked()) return;

      raf1 = window.requestAnimationFrame(() => {
        if (cancelled) return;
        raf2 = window.requestAnimationFrame(() => {
          if (cancelled) return;
          const el = document.getElementById(hashId);
          if (!el) return;

          el.scrollIntoView({ behavior: "auto", block: "start" });
          const expectedTop = el.getBoundingClientRect().top;

          // Single bounded verification pass in case below-fold client layout settled late
          verifyTimer = window.setTimeout(() => {
            if (cancelled || isViewportScrollLocked()) return;
            const latest = document.getElementById(hashId);
            if (!latest) return;
            const drifted = Math.abs(latest.getBoundingClientRect().top - expectedTop) > 8;
            if (drifted) {
              latest.scrollIntoView({ behavior: "auto", block: "start" });
            }
          }, 160);
        });
      });
    };

    const attemptWhenReady = (attemptsLeft = 24) => {
      if (cancelled) return;
      if (isViewportScrollLocked()) return;

      if (document.getElementById(hashId)) {
        void alignToTarget();
        return;
      }

      if (attemptsLeft > 0) {
        targetPollTimer = window.setTimeout(() => attemptWhenReady(attemptsLeft - 1), 50);
      }
    };

    const onIntroSettled = () => {
      // Allow CinematicIntro cleanup/unlockDocumentScroll to finish in the next frame
      window.setTimeout(() => attemptWhenReady(), 60);
    };

    window.addEventListener("wheel", cancel, { passive: true, once: true });
    window.addEventListener("touchstart", cancel, { passive: true, once: true });
    window.addEventListener("keydown", onUserKey, { passive: true });
    window.addEventListener(INTRO_COMPLETE_EVENT, onIntroSettled);

    if (isViewportScrollLocked()) {
      unlockObserver = new MutationObserver(() => {
        if (!isViewportScrollLocked()) {
          unlockObserver?.disconnect();
          attemptWhenReady();
        }
      });
      unlockObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-intro", "data-mission-gate", "style"],
      });
      unlockObserver.observe(document.body, {
        attributes: true,
        attributeFilter: ["style"],
      });
    } else {
      attemptWhenReady();
    }

    return cancel;
  }, [router]);

  // Execute destination entrance & scroll positioning on route mount
  useEffect(() => {
    if (lastDispatchedPathRef.current === navState.path) {
      return;
    }
    lastDispatchedPathRef.current = navState.path;

    const intent = pendingIntentRef.current;
    pendingIntentRef.current = null;
    const clearPendingFrame = window.requestAnimationFrame(() =>
      setPendingIntent(null),
    );

    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }
    if (overlayClearTimerRef.current !== null) {
      window.clearTimeout(overlayClearTimerRef.current);
      overlayClearTimerRef.current = null;
    }

    const isPopNavigation = isPopStateRef.current;
    isPopStateRef.current = false;

    const mode = navState.mode;
    if (mode === "idle") {
      const idleFrame = window.requestAnimationFrame(() => {
        setTransitionPhase("idle");
        setOverlayBurst(null);
      });
      return () => {
        window.cancelAnimationFrame(clearPendingFrame);
        window.cancelAnimationFrame(idleFrame);
      };
    }

    // Batch 1 preservation: Reset scroll cleanly to top (or target hash) on forward
    // navigations, while preserving native browser Back/Forward scroll restoration.
    let scrollFixFrame = 0;
    let scrollFixVerify = 0;
    let arrivedSection: HTMLElement | null = null;
    if (!isPopNavigation) {
      const activeHash = window.location.hash;
      if (activeHash && activeHash.length > 1) {
        const hashId = decodeURIComponent(activeHash.slice(1));
        scrollFixFrame = window.requestAnimationFrame(() => {
          const sectionEl = document.getElementById(hashId);
          arrivedSection = sectionEl;
          sectionEl?.scrollIntoView({ behavior: "auto", block: "start" });
          const expectedTop = sectionEl?.getBoundingClientRect().top ?? 72;
          if (mode === "to-section" && sectionEl) {
            markSectionArrived(sectionEl);
          }
          scrollFixVerify = window.setTimeout(() => {
            const latest = document.getElementById(hashId);
            if (!latest) return;
            if (Math.abs(latest.getBoundingClientRect().top - expectedTop) > 8) {
              latest.scrollIntoView({ behavior: "auto", block: "start" });
            }
          }, 220);
        });
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
        scrollFixFrame = window.requestAnimationFrame(() => {
          window.scrollTo({ top: 0, left: 0, behavior: "auto" });
        });
      }
    }

    const reduced =
      Boolean(shouldReduceMotion) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const clearReducedFrame = window.requestAnimationFrame(() => {
        setTransitionPhase("idle");
        setOverlayBurst(null);
      });
      return () => {
        window.cancelAnimationFrame(clearPendingFrame);
        window.cancelAnimationFrame(clearReducedFrame);
        if (scrollFixFrame !== 0) window.cancelAnimationFrame(scrollFixFrame);
        if (scrollFixVerify !== 0) window.clearTimeout(scrollFixVerify);
      };
    }

    const durationMs = ROUTE_WARP_DURATIONS[mode];
    const eventColors =
      mode === "to-section"
        ? {
            ...resolveSectionAccent(
              typeof window !== "undefined"
                ? window.location.hash.replace(/^#/, "")
                : "",
            ),
            index: -1,
          }
        : resolveRouteColors(navState.path);

    const accentColor = intent?.accentColor ?? navState.accentColor ?? eventColors.accentColor;
    const secondaryColor = intent?.secondaryColor ?? eventColors.secondaryColor;
    const originX = intent?.originX ?? 0.5;
    const originY = intent?.originY ?? 0.48;
    const directionSign = intent?.directionSign ?? navState.directionSign;
    const style = intent?.style ?? resolveTransitionStyle(mode, "", directionSign);

    const startFrame = window.requestAnimationFrame(() => {
      burstCounterRef.current += 1;
      const enterBurstId = burstCounterRef.current;

      setTransitionPhase("entering");
      setOverlayBurst({
        id: enterBurstId,
        mode,
        style,
        phase: "entering",
        accentColor,
        secondaryColor,
        originX,
        originY,
        directionSign,
      });

      window.dispatchEvent(
        new CustomEvent<CosmicWarpEventDetail>(COSMIC_WARP_EVENT, {
          detail: {
            mode,
            style,
            phase: "entering",
            durationMs,
            accentColor,
            secondaryColor,
            originX,
            originY,
            directionSign,
          },
        }),
      );

      if (arrivedSection && mode === "to-section") {
        markSectionArrived(arrivedSection);
      }

      overlayClearTimerRef.current = window.setTimeout(() => {
        overlayClearTimerRef.current = null;
        setOverlayBurst((curr) => (curr?.id === enterBurstId ? null : curr));
        setTransitionPhase("idle");
      }, durationMs + 70);
    });

    return () => {
      window.cancelAnimationFrame(clearPendingFrame);
      if (scrollFixFrame !== 0) window.cancelAnimationFrame(scrollFixFrame);
      if (scrollFixVerify !== 0) window.clearTimeout(scrollFixVerify);
      window.cancelAnimationFrame(startFrame);
    };
  }, [navState.path, navState.mode, navState.accentColor, navState.directionSign, shouldReduceMotion]);

  // Special non-blocking discovery / Genesis ignition transition trigger
  useEffect(() => {
    const onSpecialTransition = (event: Event) => {
      const reduced =
        Boolean(shouldReduceMotion) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      const detail = (event as CustomEvent<SpecialTransitionEventDetail>).detail;
      if (!detail) return;

      burstCounterRef.current += 1;
      const burstId = burstCounterRef.current;
      const durationMs = detail.durationMs ?? 720;

      setOverlayBurst({
        id: burstId,
        mode: "to-event",
        style: detail.style,
        phase: "entering",
        accentColor: detail.accentColor,
        secondaryColor: detail.secondaryColor ?? "#A855F7",
        originX: 0.5,
        originY: 0.46,
        directionSign: 1,
      });

      if (overlayClearTimerRef.current !== null) {
        window.clearTimeout(overlayClearTimerRef.current);
      }
      overlayClearTimerRef.current = window.setTimeout(() => {
        overlayClearTimerRef.current = null;
        setOverlayBurst((curr) => (curr?.id === burstId ? null : curr));
      }, durationMs + 60);
    };

    window.addEventListener(SPECIAL_TRANSITION_EVENT, onSpecialTransition);
    return () => {
      window.removeEventListener(SPECIAL_TRANSITION_EVENT, onSpecialTransition);
      clearScheduledTimers();
    };
  }, [clearScheduledTimers, shouldReduceMotion]);

  const activeMode =
    transitionPhase === "outgoing" && pendingIntent
      ? pendingIntent.mode
      : navState.mode;
  const activeAccent =
    transitionPhase === "outgoing" && pendingIntent
      ? pendingIntent.accentColor
      : navState.accentColor;
  const activeDirection =
    transitionPhase === "outgoing" && pendingIntent
      ? pendingIntent.directionSign
      : navState.directionSign;

  return (
    <PageTransitionContext.Provider
      value={{
        pathname,
        transitionMode: activeMode,
        transitionPhase,
        transitionAccent: activeAccent,
        transitionDirection: activeDirection,
        triggerSectionCue,
        navigateWithWarp,
      }}
    >
      {children}
      <CosmicTransitionOverlay burst={overlayBurst} />
    </PageTransitionContext.Provider>
  );
}

export function usePageTransition() {
  return useContext(PageTransitionContext);
}
