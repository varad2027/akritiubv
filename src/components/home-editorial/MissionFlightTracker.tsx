"use client";

import { useEffect, useState } from "react";

const MISSION_WAYPOINTS = [
  { id: "hero", code: "00", label: "Starlight Origin" },
  { id: "star-birth", code: "01", label: "The Story of a Star" },
  { id: "home-events", code: "02", label: "Worlds of Discovery" },
  { id: "home-experiences", code: "03", label: "Cosmic Laboratory" },
  { id: "home-about", code: "04", label: "Origin of AKRITI" },
  { id: "home-sponsors", code: "05", label: "Cosmic Alliance" },
  { id: "home-team", code: "06", label: "Constellation of Minds" },
] as const;

/**
 * Unobtrusive vertical mission trajectory wayfinder shown only on wide desktop viewports (>= 1420px)
 * so scrolling across `/` feels like navigating checkpoints along an active orbital flightpath.
 */
export function MissionFlightTracker() {
  const [activeId, setActiveId] = useState<string>("hero");

  useEffect(() => {
    let rafId = 0;

    const syncWaypoint = () => {
      rafId = 0;
      const probeY = window.innerHeight * 0.42;
      let resolved = "hero";
      for (const wp of MISSION_WAYPOINTS) {
        const el = document.getElementById(wp.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= probeY) {
          resolved = wp.id;
        }
      }
      setActiveId((prev) => (prev === resolved ? prev : resolved));
    };

    const scheduleSync = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(syncWaypoint);
    };

    syncWaypoint();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });

    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
    };
  }, []);

  const handleJumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <aside
      aria-label="Mission chapter flight trajectory"
      className="pointer-events-auto fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-0.5 min-[1420px]:flex"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-4 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/15 to-transparent"
      />
      {MISSION_WAYPOINTS.map((wp) => {
        const isActive = wp.id === activeId;
        return (
          <button
            key={wp.id}
            type="button"
            onClick={() => handleJumpTo(wp.id)}
            aria-label={`Jump to sector ${wp.code}: ${wp.label}`}
            aria-current={isActive ? "step" : undefined}
            title={`${wp.code} · ${wp.label}`}
            className="focus-ring-nebula group relative flex h-11 w-11 items-center justify-center rounded-full cursor-pointer"
          >
            {isActive ? (
              <span
                aria-hidden="true"
                className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#38BDF8]/20 shadow-[0_0_12px_rgba(56,189,248,0.85)] ring-1 ring-[#38BDF8]"
              >
                <span className="h-1.5 w-1.5 rotate-45 bg-[#F8FAFC]" />
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-white/25 transition-all duration-200 group-hover:scale-150 group-hover:bg-[#38BDF8]"
              />
            )}
          </button>
        );
      })}
    </aside>
  );
}
