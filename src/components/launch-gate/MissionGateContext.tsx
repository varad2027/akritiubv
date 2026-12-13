"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { MISSION_LAUNCH_STORAGE_KEY, REPLAY_LAUNCH_EVENT } from "@/lib/motion";
import { lockDocumentScroll } from "@/lib/scrollLock";

export type MissionGateStage =
  | "standby"
  | "charging"
  | "ignition"
  | "liftoff"
  | "atmospheric-transition"
  | "cosmic-reveal"
  | "access-granted";

interface MissionGateContextValue {
  stage: MissionGateStage;
  setStage: (stage: MissionGateStage) => void;
  hydrated: boolean;
  isAccessGranted: boolean;
  isLocked: boolean;
  isReplay: boolean;
  targetPath: string;
  completeAccessGrant: () => void;
  replayLaunch: () => void;
  cancelReplay: () => void;
}

const MissionGateContext = createContext<MissionGateContextValue>({
  stage: "standby",
  setStage: () => {},
  hydrated: false,
  isAccessGranted: false,
  isLocked: true,
  isReplay: false,
  targetPath: "/",
  completeAccessGrant: () => {},
  replayLaunch: () => {},
  cancelReplay: () => {},
});

export function useMissionGate(): MissionGateContextValue {
  return useContext(MissionGateContext);
}

/**
 * Global Mission Genesis Launch Gate Coordinator:
 * - Enforces mandatory spacecraft ignition across `/` and all direct internal routes before access.
 * - Distributes distinct 7-stage launch lifecycle (`standby` -> `access-granted`).
 * - Applies native HTML `inert` + `lockDocumentScroll()` + CSS shield across `#akriti-site-shell`
 *   until launch reveal finishes completely.
 * - Persists completion across page navigation, browser history & refresh in `sessionStorage`
 *   while supporting explicit non-destructive `replayLaunch()`.
 */
export function MissionGateProvider({
  children,
  gateOverlay,
}: {
  children: ReactNode;
  gateOverlay: ReactNode;
}) {
  const pathname = usePathname();
  const [stage, setStageState] = useState<MissionGateStage>("standby");
  const [hydrated, setHydrated] = useState(false);
  const [isReplay, setIsReplay] = useState(false);

  const shellRef = useRef<HTMLDivElement | null>(null);
  const prevGrantedRef = useRef(false);

  // Sync persisted launch completion cleanly after mount without hydration mismatch
  useEffect(() => {
    let alreadyLaunched = false;
    try {
      alreadyLaunched =
        window.sessionStorage.getItem(MISSION_LAUNCH_STORAGE_KEY) === "1";
    } catch {
      alreadyLaunched = false;
    }

    const frame = window.requestAnimationFrame(() => {
      setHydrated(true);
      if (alreadyLaunched) {
        prevGrantedRef.current = true;
        setStageState("access-granted");
        document.documentElement.dataset.missionGate = "unlocked";
      } else {
        prevGrantedRef.current = false;
        setStageState("standby");
        document.documentElement.dataset.missionGate = "locked";
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  const isAccessGranted = stage === "access-granted";
  const isLocked = !isAccessGranted;

  // Enforce strict `inert` lock + document scroll lock across every non-granted stage
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) return;

    if (isLocked) {
      shell.inert = true;
      if (hydrated) {
        document.documentElement.dataset.missionGate = isReplay
          ? "replaying"
          : "locked";
      }
      const unlockScroll = lockDocumentScroll();
      return () => {
        unlockScroll();
      };
    } else {
      shell.inert = false;
      document.documentElement.dataset.missionGate = "unlocked";
      if (window.location.pathname === "/" && !window.location.hash) {
        window.scrollTo({ top: 0, behavior: "auto" });
      }

      // Transfer keyboard focus smoothly into main content only right after launch finishes
      if (!prevGrantedRef.current && hydrated) {
        prevGrantedRef.current = true;
        window.requestAnimationFrame(() => {
          const heading = document.querySelector<HTMLElement>(
            "#main-content h1, #main-content",
          );
          if (heading) {
            if (!heading.hasAttribute("tabindex")) {
              heading.setAttribute("tabindex", "-1");
            }
            heading.focus({ preventScroll: true });
          }
        });
      }
    }
  }, [hydrated, isLocked, isReplay]);

  const setStage = useCallback((nextStage: MissionGateStage) => {
    setStageState(nextStage);
  }, []);

  const completeAccessGrant = useCallback(() => {
    try {
      window.sessionStorage.setItem(MISSION_LAUNCH_STORAGE_KEY, "1");
    } catch {
      // Ignore restricted storage contexts
    }
    setIsReplay(false);
    setStageState("access-granted");
    document.documentElement.dataset.missionGate = "unlocked";
  }, []);

  const replayLaunch = useCallback(() => {
    prevGrantedRef.current = false;
    setIsReplay(true);
    setStageState("standby");
    document.documentElement.dataset.missionGate = "replaying";
  }, []);

  const cancelReplay = useCallback(() => {
    if (!isReplay) return;
    setIsReplay(false);
    setStageState("access-granted");
    document.documentElement.dataset.missionGate = "unlocked";
  }, [isReplay]);

  useEffect(() => {
    window.addEventListener(REPLAY_LAUNCH_EVENT, replayLaunch);
    return () => window.removeEventListener(REPLAY_LAUNCH_EVENT, replayLaunch);
  }, [replayLaunch]);

  const value = useMemo<MissionGateContextValue>(
    () => ({
      stage,
      setStage,
      hydrated,
      isAccessGranted,
      isLocked,
      isReplay,
      targetPath: pathname || "/",
      completeAccessGrant,
      replayLaunch,
      cancelReplay,
    }),
    [
      cancelReplay,
      completeAccessGrant,
      hydrated,
      isAccessGranted,
      isLocked,
      isReplay,
      pathname,
      replayLaunch,
      setStage,
      stage,
    ],
  );

  return (
    <MissionGateContext.Provider value={value}>
      <div
        id="akriti-site-shell"
        ref={shellRef}
        aria-hidden={isLocked ? true : undefined}
        className="flex min-h-full flex-1 flex-col transition-opacity duration-500"
      >
        {children}
      </div>
      {gateOverlay}
    </MissionGateContext.Provider>
  );
}
