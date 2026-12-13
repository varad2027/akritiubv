"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  motion,
  useInView,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  COSMIC_EASE,
  imageRevealVariants,
  sectionTransitionVariants,
  staggerContainerVariants,
  staggerItemVariants,
} from "@/lib/motion";

/**
 * Hydration-safe reduced-motion hook: always returns `false` during SSR and the
 * initial hydration pass (preventing React #418 mismatches), then syncs with
 * `(prefers-reduced-motion: reduce)` immediately after mount.
 */
export function useSafeReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const frame = window.requestAnimationFrame(() => setReduced(mq.matches));
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", onChange);
    return () => {
      window.cancelAnimationFrame(frame);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  return reduced;
}

/**
 * Tracks whether a motion element should display at full visibility.
 * Immediately reveals elements inside OR already above the viewport
 * (e.g. after browser Back/Forward scroll restoration or anchor jumps) so no
 * headings or sections ever remain stuck dim or invisible above the fold.
 */
export function useRevealVisibility(
  ref: RefObject<HTMLElement | null>,
  inView = true,
): { shouldReduceMotion: boolean; isVisible: boolean } {
  const shouldReduceMotion = useSafeReducedMotion();
  const isInView = useInView(ref, { once: true, amount: 0.08 });
  const [hasEnteredOrPassed, setHasEnteredOrPassed] = useState(!inView);

  useEffect(() => {
    if (!inView || hasEnteredOrPassed) return;

    if (shouldReduceMotion || isInView) {
      const frame = window.requestAnimationFrame(() =>
        setHasEnteredOrPassed(true),
      );
      return () => window.cancelAnimationFrame(frame);
    }

    const checkPosition = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // Reveal when inside viewport OR already scrolled past above it (`rect.top < 0`).
      if (rect.top <= window.innerHeight * 0.96) {
        setHasEnteredOrPassed(true);
      }
    };

    const initialFrame = window.requestAnimationFrame(checkPosition);
    window.addEventListener("scroll", checkPosition, { passive: true });
    window.addEventListener("resize", checkPosition, { passive: true });

    return () => {
      window.cancelAnimationFrame(initialFrame);
      window.removeEventListener("scroll", checkPosition);
      window.removeEventListener("resize", checkPosition);
    };
  }, [ref, inView, isInView, shouldReduceMotion, hasEnteredOrPassed]);

  return {
    shouldReduceMotion,
    isVisible: !inView || shouldReduceMotion || isInView || hasEnteredOrPassed,
  };
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  inView?: boolean;
}

/**
 * Reusable scroll-triggered (or mount-triggered) fade & subtle vertical reveal container.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 18,
  inView = true,
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { shouldReduceMotion, isVisible } = useRevealVisibility(ref, inView);

  return (
    <motion.div
      ref={ref}
      initial={shouldReduceMotion ? false : { opacity: 0, y }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.5, delay: isVisible ? delay : 0, ease: COSMIC_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps {
  children: ReactNode;
  className?: string;
  inView?: boolean;
}

/**
 * Staggered entrance parent for typography blocks, telemetry rows, and cards.
 */
export function StaggerGroup({
  children,
  className,
  inView = true,
}: StaggerGroupProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { shouldReduceMotion, isVisible } = useRevealVisibility(ref, inView);

  return (
    <motion.div
      ref={ref}
      variants={staggerContainerVariants}
      initial={shouldReduceMotion ? false : "hidden"}
      animate={isVisible ? "visible" : "hidden"}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
}

/**
 * Child item paired with <StaggerGroup>.
 */
export function StaggerItem({ children, className }: StaggerItemProps) {
  return (
    <motion.div variants={staggerItemVariants} className={className}>
      {children}
    </motion.div>
  );
}

interface ImageRevealProps {
  children: ReactNode;
  className?: string;
}

/**
 * Restrained opacity + scale reveal for cosmic imagery.
 */
export function ImageReveal({ children, className }: ImageRevealProps) {
  return (
    <motion.div
      variants={imageRevealVariants}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface SectionRevealProps {
  children: ReactNode;
  className?: string;
  inView?: boolean;
}

/**
 * Consistent section-level entrance transition.
 */
export function SectionReveal({
  children,
  className,
  inView = true,
}: SectionRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { shouldReduceMotion, isVisible } = useRevealVisibility(ref, inView);

  return (
    <motion.div
      ref={ref}
      variants={sectionTransitionVariants}
      initial={shouldReduceMotion ? false : "hidden"}
      animate={isVisible ? "visible" : "hidden"}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface ParallaxArtworkProps {
  children: ReactNode;
  className?: string;
  offsetY?: number;
}

/**
 * Restrained scroll-driven vertical & scale parallax wrapper for selected artwork.
 * Automatically flattens motion when `prefers-reduced-motion: reduce` is enabled.
 */
export function ParallaxArtwork({
  children,
  className,
  offsetY = 18,
}: ParallaxArtworkProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useSafeReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [-offsetY, offsetY],
  );
  const scale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    shouldReduceMotion ? [1, 1, 1] : [0.985, 1.02, 0.99],
  );

  return (
    <div ref={containerRef} className={className}>
      <motion.div style={{ y, scale }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
