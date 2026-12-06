"use client";

import { useEffect, useRef } from "react";
import {
  COSMIC_ENV_EVENT,
  COSMIC_ENVIRONMENT_PROFILES,
  COSMIC_WARP_EVENT,
  SECTION_AMBIENT_PALETTE,
  type CosmicEnvironmentEventDetail,
  type CosmicWarpEventDetail,
} from "@/lib/motion";
import { ALL_SECTION_ITEMS } from "@/lib/navigation";

/**
 * Persistent GPU-composited multi-layer cosmic nebula & ambient light environment.
 * Continuously evolves across routes and homepage scrolling:
 * - Layer 1A–1C: Three independent drifting radial nebula strata with scroll depth parallax.
 * - Layer 2: Scroll-responsive section-dependent ambient color wash & breathing luminosity.
 * - Layer 3: Subtle ambient warp bloom pulse synced with COSMIC_WARP_EVENT.
 * - Layer 4: Fine-pointer desktop parallax clamped cleanly and disabled under reduced motion.
 */
export function CosmicBackdrop() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sectionWashRef = useRef<HTMLDivElement | null>(null);
  const warpWashRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia("(pointer: fine)");

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let pointerRafId: number | null = null;
    let scrollRafId = 0;
    let warpClearTimer: number | null = null;
    let activeSectorId = "";
    let currentEnvState: keyof typeof COSMIC_ENVIRONMENT_PROFILES = "awakening";

    const resetParallax = () => {
      targetX = 0;
      targetY = 0;
      currentX = 0;
      currentY = 0;
      container.style.setProperty("--cb-px", "0px");
      container.style.setProperty("--cb-py", "0px");
    };

    const canTrackPointer = () =>
      !motionQuery.matches &&
      finePointerQuery.matches &&
      window.innerWidth >= 1024 &&
      !document.hidden;

    const stopPointerLoop = () => {
      if (pointerRafId !== null) {
        window.cancelAnimationFrame(pointerRafId);
        pointerRafId = null;
      }
    };

    const pointerTick = () => {
      if (!canTrackPointer()) {
        stopPointerLoop();
        return;
      }

      currentX += (targetX - currentX) * 0.065;
      currentY += (targetY - currentY) * 0.065;

      container.style.setProperty("--cb-px", `${currentX.toFixed(2)}px`);
      container.style.setProperty("--cb-py", `${currentY.toFixed(2)}px`);

      if (
        Math.abs(targetX - currentX) > 0.05 ||
        Math.abs(targetY - currentY) > 0.05
      ) {
        pointerRafId = window.requestAnimationFrame(pointerTick);
      } else {
        pointerRafId = null;
      }
    };

    const schedulePointerTick = () => {
      if (pointerRafId === null && canTrackPointer()) {
        pointerRafId = window.requestAnimationFrame(pointerTick);
      }
    };

    const updateScrollBackdrop = () => {
      scrollRafId = 0;
      if (motionQuery.matches) {
        container.style.setProperty("--cb-sy", "0px");
        container.style.setProperty("--cb-scale", "1");
        return;
      }

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      // Smooth continuous vertical drift and subtle depth breathing across deep nebula pockets
      const syOffset = (-progress * 96).toFixed(1);
      const scaleVal = (1 + Math.sin(progress * Math.PI) * 0.045).toFixed(4);
      container.style.setProperty("--cb-sy", `${syOffset}px`);
      container.style.setProperty("--cb-scale", scaleVal);

      // Subtle section-dependent spectral nebula color shift (DOM attribute/style only, zero re-render)
      const anchorY = window.innerHeight * 0.42;
      let resolvedId = "hero";
      for (const item of ALL_SECTION_ITEMS) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY) {
          resolvedId = item.id;
        }
      }

      if (resolvedId !== activeSectorId && sectionWashRef.current) {
        activeSectorId = resolvedId;
        const theme =
          SECTION_AMBIENT_PALETTE[resolvedId] ?? SECTION_AMBIENT_PALETTE.hero;
        const envProfile = COSMIC_ENVIRONMENT_PROFILES[currentEnvState];
        sectionWashRef.current.style.background = `radial-gradient(ellipse 78% 54% at 52% 46%, ${theme.nebulaRgba} 0%, ${envProfile.nebulaTintRgba} 46%, rgba(15, 23, 42, 0.08) 64%, transparent 82%)`;
      }
    };

    const handleEnvironmentChange = (event: Event) => {
      if (motionQuery.matches || !sectionWashRef.current) return;
      const detail = (event as CustomEvent<CosmicEnvironmentEventDetail>).detail;
      if (!detail) return;
      currentEnvState = detail.state;
      const envProfile = COSMIC_ENVIRONMENT_PROFILES[detail.state];
      const theme =
        SECTION_AMBIENT_PALETTE[activeSectorId || "hero"] ??
        SECTION_AMBIENT_PALETTE.hero;
      sectionWashRef.current.style.background = `radial-gradient(ellipse 78% 54% at 52% 46%, ${theme.nebulaRgba} 0%, ${envProfile.nebulaTintRgba} 46%, rgba(15, 23, 42, 0.08) 64%, transparent 82%)`;
      sectionWashRef.current.style.opacity = String(envProfile.backdropOpacity);
    };

    const scheduleScrollUpdate = () => {
      if (scrollRafId !== 0) return;
      scrollRafId = window.requestAnimationFrame(updateScrollBackdrop);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !canTrackPointer()) return;
      const nx = event.clientX / Math.max(1, window.innerWidth) - 0.5;
      const ny = event.clientY / Math.max(1, window.innerHeight) - 0.5;
      targetX = nx * 28;
      targetY = ny * 20;
      schedulePointerTick();
    };

    const handleWarpEvent = (event: Event) => {
      if (motionQuery.matches || !warpWashRef.current) return;
      const detail = (event as CustomEvent<CosmicWarpEventDetail>).detail;
      if (!detail) return;
      const wash = warpWashRef.current;
      wash.style.background = `radial-gradient(circle at ${(detail.originX ?? 0.5) * 100}% ${(detail.originY ?? 0.48) * 100}%, ${detail.accentColor}30 0%, rgba(124, 58, 237, 0.16) 44%, transparent 78%)`;
      wash.style.opacity = detail.mode === "to-section" ? "0.45" : "0.9";
      if (warpClearTimer !== null) window.clearTimeout(warpClearTimer);
      warpClearTimer = window.setTimeout(() => {
        if (warpWashRef.current) {
          warpWashRef.current.style.opacity = "0";
        }
      }, Math.max(240, detail.durationMs));
    };

    const handleStateChange = () => {
      if (!canTrackPointer()) {
        stopPointerLoop();
        resetParallax();
      }
      scheduleScrollUpdate();
    };

    updateScrollBackdrop();
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
    window.addEventListener("resize", handleStateChange, { passive: true });
    window.addEventListener(COSMIC_WARP_EVENT, handleWarpEvent);
    window.addEventListener(COSMIC_ENV_EVENT, handleEnvironmentChange);
    document.addEventListener("visibilitychange", handleStateChange);
    motionQuery.addEventListener("change", handleStateChange);
    finePointerQuery.addEventListener("change", handleStateChange);

    return () => {
      stopPointerLoop();
      if (scrollRafId !== 0) window.cancelAnimationFrame(scrollRafId);
      if (warpClearTimer !== null) window.clearTimeout(warpClearTimer);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("scroll", scheduleScrollUpdate);
      window.removeEventListener("resize", handleStateChange);
      window.removeEventListener(COSMIC_WARP_EVENT, handleWarpEvent);
      window.removeEventListener(COSMIC_ENV_EVENT, handleEnvironmentChange);
      document.removeEventListener("visibilitychange", handleStateChange);
      motionQuery.removeEventListener("change", handleStateChange);
      finePointerQuery.removeEventListener("change", handleStateChange);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Layer 1A: Primary Violet & Indigo Nebula Veil (full-bleed ellipse prevents portrait seam) */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          transform:
            "translate3d(calc(var(--cb-px, 0px) * -0.55), calc(var(--cb-py, 0px) * -0.55 + var(--cb-sy, 0px) * 0.45), 0)",
        }}
      >
        <div
          className="animate-nebula-drift-a absolute -inset-[22%] opacity-82 will-change-transform"
          style={{
            background:
              "radial-gradient(ellipse 48% 44% at 26% 28%, rgba(124, 58, 237, 0.28) 0%, rgba(168, 85, 247, 0.12) 42%, transparent 74%)",
          }}
        />
      </div>

      {/* Layer 1B: Secondary Electric-Blue & Magenta Counter-Drift */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          transform:
            "translate3d(calc(var(--cb-px, 0px) * 0.8), calc(var(--cb-py, 0px) * 0.7 + var(--cb-sy, 0px) * -0.35), 0)",
        }}
      >
        <div
          className="animate-nebula-drift-b absolute -inset-[22%] opacity-78 will-change-transform"
          style={{
            background:
              "radial-gradient(ellipse 46% 44% at 76% 74%, rgba(56, 189, 248, 0.24) 0%, rgba(232, 121, 249, 0.12) 44%, transparent 74%)",
          }}
        />
      </div>

      {/* Layer 1C: Mid-Plane Deep Magenta & Indigo Stellar Birth Pocket */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{
          transform:
            "translate3d(calc(var(--cb-px, 0px) * 0.35), calc(var(--cb-py, 0px) * -0.4 + var(--cb-sy, 0px) * 0.7), 0) scale(var(--cb-scale, 1))",
        }}
      >
        <div
          className="animate-nebula-drift-c absolute -inset-[20%] will-change-transform"
          style={{
            background:
              "radial-gradient(ellipse 44% 40% at 52% 48%, rgba(168, 85, 247, 0.16) 0%, rgba(56, 189, 248, 0.08) 44%, transparent 72%)",
          }}
        />
      </div>

      {/* Layer 2: Scroll-Responsive Section-Dependent Spectral Ambient Shift */}
      <div
        ref={sectionWashRef}
        className="animate-ambient-luminosity absolute inset-0 transition-[background] duration-1000 ease-out"
        style={{
          background:
            "radial-gradient(ellipse 78% 54% at 52% 46%, rgba(124, 58, 237, 0.18) 0%, rgba(15, 23, 42, 0.06) 54%, transparent 80%)",
        }}
      />

      {/* Layer 3: Transition-Synced Ambient Nebula Energy Bloom */}
      <div
        ref={warpWashRef}
        className="absolute inset-0 opacity-0 transition-opacity duration-300 ease-out"
      />

      {/* Subtle Deep-Space Contrasting Edge Vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 90% 84% at 50% 45%, transparent 48%, rgba(3, 5, 11, 0.68) 100%)",
        }}
      />
    </div>
  );
}
