"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Radio } from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { COSMIC_EASE } from "@/lib/motion";

interface EventEnergyFilamentsProps {
  primaryColor: string;
  secondaryColor: string;
}

/**
 * Decorative GPU-composited energy filaments drawn along the destination
 * event header boundary to reinforce dimensional emergence without adding clutter.
 */
export function EventEnergyFilaments({
  primaryColor,
  secondaryColor,
}: EventEnergyFilamentsProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <>
      <svg
        aria-hidden="true"
        viewBox="0 0 800 24"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-0 h-5 w-full opacity-60"
      >
        <motion.path
          d="M 16 6 L 200 6 L 224 14 L 420 14"
          fill="none"
          stroke={primaryColor}
          strokeOpacity="0.48"
          strokeWidth="1.2"
          strokeLinecap="round"
          initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.68, delay: 0.06, ease: COSMIC_EASE }}
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 800 24"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-5 w-full opacity-50"
      >
        <motion.path
          d="M 784 18 L 590 18 L 566 10 L 390 10"
          fill="none"
          stroke={secondaryColor}
          strokeOpacity="0.42"
          strokeWidth="1.1"
          strokeLinecap="round"
          initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.72, delay: 0.12, ease: COSMIC_EASE }}
        />
      </svg>
    </>
  );
}

interface EventEntranceGroupProps {
  children: ReactNode;
  variant: "heading" | "artwork" | "supporting";
  className?: string;
}

/**
 * Coordinated visual hierarchy entrance for `/events/[slug]`.
 * Renders immediately (`initial={false}`) on direct SSR load/refresh (`idle`)
 * and plays sleek choreographed entrances during in-app warp/portal arrivals.
 */
export function EventEntranceGroup({
  children,
  variant,
  className,
}: EventEntranceGroupProps) {
  const shouldReduceMotion = useReducedMotion();
  const { transitionMode } = usePageTransition();

  const animateOnArrival = transitionMode !== "idle" && !shouldReduceMotion;

  const initial = !animateOnArrival
    ? false
    : variant === "heading"
      ? { opacity: 0, y: 20 }
      : variant === "artwork"
        ? { opacity: 0, scale: 0.78 }
        : { opacity: 0, y: 24 };

  const animate =
    variant === "artwork"
      ? { opacity: 1, scale: 1 }
      : { opacity: 1, y: 0 };

  const transition =
    variant === "heading"
      ? { duration: 0.48, delay: 0.12, ease: COSMIC_EASE }
      : variant === "artwork"
        ? { duration: 0.54, delay: 0.18, ease: COSMIC_EASE }
        : { duration: 0.5, delay: 0.24, ease: COSMIC_EASE };

  return (
    <motion.div
      initial={initial}
      animate={animate}
      transition={transition}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface EventPortalTelemetryProps {
  eventId: string;
  primaryColor: string;
}

/**
 * Registers event discovery on destination route visit and offers a
 * non-blocking interactive portal signal pulse into the cosmic canvas.
 */
export function EventPortalTelemetry({
  eventId,
  primaryColor,
}: EventPortalTelemetryProps) {
  const { recordEventExplored, emitCosmicPulse } = useUniverse();
  const [pulseCount, setPulseCount] = useState(0);

  useEffect(() => {
    recordEventExplored(eventId);
  }, [eventId, recordEventExplored]);

  return (
    <button
      type="button"
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setPulseCount((c) => c + 1);
        emitCosmicPulse({
          originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
          originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
          accentColor: primaryColor,
          kind: "burst",
        });
      }}
      className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[#05070E]/65 px-4 py-2 font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)] transition-colors hover:border-white/30 hover:text-white"
    >
      <Radio className="h-3.5 w-3.5" style={{ color: primaryColor }} aria-hidden="true" />
      <span>{pulseCount > 0 ? `Signal Sent (${pulseCount})` : "Portal Beacon"}</span>
    </button>
  );
}
