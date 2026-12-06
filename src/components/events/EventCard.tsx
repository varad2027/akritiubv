"use client";

import { useRef, type MouseEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { EventMotif } from "@/components/events/EventMotif";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { interactiveButtonTap, interactiveCardHover } from "@/lib/motion";
import type { FestivalEvent } from "@/types/event";

interface EventCardProps {
  event: FestivalEvent;
  onOpenPreview: (event: FestivalEvent, triggerEl: HTMLElement | null) => void;
}

/**
 * Individual NEBULA GENESIS discovery card featuring a bespoke SVG motif,
 * restrained desktop-only tilt + radial pointer glow, stardust shimmer, and
 * accessible modal trigger semantics.
 */
export function EventCard({ event, onOpenPreview }: EventCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const { prefetchEventSlug, setGravityWell } = useUniverse();
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const primary = event.constellationPosition.accentColor;
  const secondary = event.visualIdentity.secondaryColor;
  const hasConfirmedMeta = Boolean(event.category || event.date || event.venue);

  const handlePointerMove = (e: MouseEvent<HTMLButtonElement>) => {
    const el = buttonRef.current;
    if (!el || shouldReduceMotion) return;
    if (window.innerWidth < 1024 || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = x / Math.max(1, rect.width) - 0.5;
    const ny = y / Math.max(1, rect.height) - 0.5;

    el.style.setProperty("--glow-x", `${x.toFixed(1)}px`);
    el.style.setProperty("--glow-y", `${y.toFixed(1)}px`);
    el.style.transform = `perspective(900px) rotateX(${(-ny * 4.5).toFixed(2)}deg) rotateY(${(nx * 4.5).toFixed(2)}deg)`;
  };

  const activateCardGravity = () => {
    const el = buttonRef.current;
    if (!el || shouldReduceMotion) return;
    if (window.innerWidth < 1024 || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }
    const rect = el.getBoundingClientRect();
    setGravityWell({
      active: true,
      x: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      y: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      strength: 0.78,
      radius: 240,
      accentColor: primary,
    });
  };

  const handlePointerLeave = () => {
    setGravityWell(null);
    const el = buttonRef.current;
    if (!el) return;
    el.style.transform = "";
  };

  return (
    <motion.div
      whileHover={shouldReduceMotion ? undefined : interactiveCardHover}
      whileTap={shouldReduceMotion ? undefined : interactiveButtonTap}
      className="h-full"
    >
      <button
        ref={buttonRef}
        type="button"
        data-gravity-well="true"
        onClick={() => {
          prefetchEventSlug(event.slug);
          setGravityWell(null);
          const el = buttonRef.current;
          if (el && !shouldReduceMotion) {
            el.classList.remove("akriti-nav-illuminated");
            window.requestAnimationFrame(() => {
              if (!el.isConnected) return;
              el.classList.add("akriti-nav-illuminated");
              window.setTimeout(() => el.classList.remove("akriti-nav-illuminated"), 260);
            });
          }
          onOpenPreview(event, buttonRef.current);
        }}
        onMouseEnter={() => {
          prefetchEventSlug(event.slug);
          activateCardGravity();
        }}
        onFocus={() => {
          prefetchEventSlug(event.slug);
          activateCardGravity();
        }}
        onBlur={() => setGravityWell(null)}
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
        aria-haspopup="dialog"
        aria-label={`Preview ${event.name} (${event.code})`}
        className="focus-ring-nebula nebula-card-tilt akriti-warp-source group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#0A0F1F]/78 p-5 text-left hover:border-white/25 hover:bg-[#0D1428]/90"
      >
        {/* Subtle top hairline accent */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2px] opacity-65 transition-opacity duration-200 group-hover:opacity-100"
          style={{
            background: `linear-gradient(90deg, ${primary}, ${secondary}, transparent)`,
          }}
        />
        {/* Portal corner reticles on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-2.5 top-2.5 h-3 w-3 border-l border-t opacity-0 transition-opacity duration-300 group-hover:opacity-80 motion-reduce:hidden"
          style={{ borderColor: primary }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r opacity-0 transition-opacity duration-300 group-hover:opacity-80 motion-reduce:hidden"
          style={{ borderColor: secondary }}
        />

        {/* Controlled radial pointer illumination + subtle star dust sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
          style={{
            background: `radial-gradient(240px circle at var(--glow-x, 50%) var(--glow-y, 35%), ${primary}1F, transparent 72%)`,
          }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-6 h-1 w-1 rounded-full bg-white/75 opacity-0 transition-opacity duration-300 group-hover:opacity-80"
          style={{
            boxShadow: `0 0 8px ${primary}, -18px 14px 0 rgba(255,255,255,0.45), -8px 26px 0 ${primary}`,
          }}
        />

        <div className="relative z-10 w-full space-y-4">
          {/* Code & Status Header */}
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
              <span
                className="h-2 w-2 rounded-full transition-shadow duration-200 group-hover:scale-110"
                style={{
                  backgroundColor: primary,
                  boxShadow: `0 0 10px ${primary}`,
                }}
                aria-hidden="true"
              />
              {event.code}
            </span>

            {event.category ? (
              <span className="rounded-full border border-[var(--border-subtle)] bg-[#05070E]/70 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-primary)]">
                {event.category}
              </span>
            ) : (
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                Details Pending
              </span>
            )}
          </div>

          {/* Bespoke Astronomical Motif Frame */}
          <div
            className="relative flex h-28 w-full items-center justify-center overflow-hidden rounded-xl border border-white/[0.06] bg-[#05070E]/85 transition-colors duration-200 group-hover:border-white/[0.16]"
            style={{
              backgroundImage: `radial-gradient(circle at 50% 50%, ${primary}1A 0%, ${secondary}0D 48%, transparent 78%)`,
            }}
          >
            <span
              aria-hidden="true"
              className="animate-orbital-spin pointer-events-none absolute h-20 w-20 rounded-full border border-dashed opacity-20 transition-all duration-300 group-hover:scale-110 group-hover:opacity-75 motion-reduce:hidden"
              style={{ borderColor: `${primary}77` }}
            />
            <span
              aria-hidden="true"
              className="animate-orbital-spin-reverse pointer-events-none absolute h-14 w-14 rounded-full border border-dotted opacity-0 transition-all duration-300 group-hover:scale-105 group-hover:opacity-65 motion-reduce:hidden"
              style={{ borderColor: `${secondary}88` }}
            />
            <EventMotif
              motif={event.visualIdentity.motif}
              primaryColor={primary}
              secondaryColor={secondary}
              className="h-20 w-28 transition-transform duration-300 group-hover:scale-110"
            />
          </div>

          {/* Confirmed Event Name */}
          <div className="space-y-1.5">
            <h3 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] transition-colors group-hover:text-white">
              {event.name}
            </h3>

            {hasConfirmedMeta ? (
              <p className="font-mono text-xs text-[var(--text-secondary)]">
                {[event.date, event.venue].filter(Boolean).join(" · ")}
              </p>
            ) : (
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                Official details pending release by ICT MARJ.
              </p>
            )}
          </div>
        </div>

        {/* Footer Action Cue */}
        <div className="relative z-10 mt-5 flex w-full items-center justify-between border-t border-[var(--border-subtle)] pt-3.5">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)] transition-colors group-hover:text-[var(--text-primary)]">
            Preview Discovery
          </span>
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[#05070E]/70 text-[var(--text-secondary)] transition-all duration-200 group-hover:border-white/25 group-hover:text-white"
            aria-hidden="true"
          >
            <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </button>
    </motion.div>
  );
}
