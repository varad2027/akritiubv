"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import {
  OUTGOING_STAGE_TARGETS,
  PAGE_TRANSITION_PRESETS,
} from "@/lib/motion";

interface PageTransitionProps {
  children: ReactNode;
}

/**
 * Direction-aware 3-stage destination page choreography synced with App Router navigation:
 * - Direct SSR/refresh (`idle`): renders immediately via `initial={false}` with zero delay.
 * - Outgoing stage (`outgoing`): visibly recedes/contracts/slides before route swap.
 * - Entering stage (`entering`): emerges intentionally out of the warp/portal apex.
 * - Once settled (`idle`): clears inline transform (`transform: none`) so nested sticky sections stay crisp.
 */
export function PageTransition({ children }: PageTransitionProps) {
  const { pathname, transitionMode, transitionPhase, transitionDirection } =
    usePageTransition();
  const shouldReduceMotion = useReducedMotion();

  const isOutgoing =
    transitionPhase === "outgoing" &&
    transitionMode !== "idle" &&
    !shouldReduceMotion;

  const preset =
    transitionMode === "idle"
      ? PAGE_TRANSITION_PRESETS.idle
      : shouldReduceMotion
        ? PAGE_TRANSITION_PRESETS.reduced
        : PAGE_TRANSITION_PRESETS[transitionMode];

  const isDirectionalEventMode =
    !shouldReduceMotion && transitionMode === "between-events";

  const activeInitial = isDirectionalEventMode
    ? {
        opacity: 0,
        scale: 0.93,
        x: transitionDirection * 56,
      }
    : preset.initial;

  const activeAnimate = isOutgoing
    ? isDirectionalEventMode
      ? {
          opacity: OUTGOING_STAGE_TARGETS["between-events"].animate.opacity,
          scale: OUTGOING_STAGE_TARGETS["between-events"].animate.scale,
          x: -transitionDirection * 42,
        }
      : OUTGOING_STAGE_TARGETS[
          transitionMode as Exclude<typeof transitionMode, "idle">
        ].animate
    : isDirectionalEventMode
      ? { opacity: 1, scale: 1, x: 0 }
      : preset.animate;

  const activeTransition = isOutgoing
    ? OUTGOING_STAGE_TARGETS[
        transitionMode as Exclude<typeof transitionMode, "idle">
      ].transition
    : preset.transition;

  const isSettled = !isOutgoing && transitionPhase === "idle";

  return (
    <motion.div
      key={pathname}
      initial={activeInitial}
      animate={activeAnimate}
      transition={activeTransition}
      className={isSettled ? undefined : "overflow-x-clip"}
      style={
        isSettled
          ? { transform: "none" }
          : { willChange: "transform, opacity" }
      }
    >
      {children}
    </motion.div>
  );
}
