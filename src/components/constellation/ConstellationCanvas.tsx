"use client";

import { useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, Eye, RotateCcw } from "lucide-react";
import {
  CONSTELLATION_SELECTED_RING_ANIMATE,
  CONSTELLATION_SELECTED_RING_TRANSITION,
  COSMIC_EASE,
  stellarPulseAnimate,
  stellarPulseTransition,
} from "@/lib/motion";
import type {
  CentralStarNode,
  ConstellationConnection,
  FestivalEvent,
  LabelPlacement,
} from "@/types/event";

interface ConstellationCanvasProps {
  centralStar: CentralStarNode;
  events: readonly FestivalEvent[];
  connections: readonly ConstellationConnection[];
  selectedId: string | null;
  hoveredId: string | null;
  exploredIds?: readonly string[];
  hasTriadDiscovery?: boolean;
  hasMasteryDiscovery?: boolean;
  shouldAnimateFormation: boolean;
  isInteractive: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onReset: () => void;
  onCoreResonance?: () => void;
  onScrollToDetails?: () => void;
  onOpenPreview?: (event: FestivalEvent, triggerEl: HTMLElement | null) => void;
}

interface AmbientStar {
  cx: number;
  cy: number;
  r: number;
  opacity: number;
  tier: "far" | "near";
}

// Deterministic background starfield inside SVG so SSR & client match identically.
const AMBIENT_STARS_DESKTOP: readonly AmbientStar[] = Array.from(
  { length: 48 },
  (_, i) => {
    const s1 = Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1;
    const s2 = Math.abs(Math.sin((i + 1) * 78.233) * 28461.231) % 1;
    const s3 = Math.abs(Math.sin((i + 1) * 39.425) * 19283.11) % 1;
    return {
      cx: Number((35 + s1 * 930).toFixed(1)),
      cy: Number((30 + s2 * 600).toFixed(1)),
      r: Number((0.65 + s3 * 1.15).toFixed(2)),
      opacity: Number((0.16 + s3 * 0.44).toFixed(2)),
      tier: s3 > 0.68 ? "near" : "far",
    };
  },
);

const AMBIENT_STARS_MOBILE: readonly AmbientStar[] = Array.from(
  { length: 30 },
  (_, i) => {
    const s1 = Math.abs(Math.sin((i + 3) * 19.31) * 31415.92) % 1;
    const s2 = Math.abs(Math.sin((i + 3) * 54.17) * 27182.81) % 1;
    const s3 = Math.abs(Math.sin((i + 3) * 91.03) * 16180.33) % 1;
    return {
      cx: Number((20 + s1 * 360).toFixed(1)),
      cy: Number((20 + s2 * 670).toFixed(1)),
      r: Number((0.6 + s3 * 1.0).toFixed(2)),
      opacity: Number((0.15 + s3 * 0.38).toFixed(2)),
      tier: s3 > 0.68 ? "near" : "far",
    };
  },
);

function getLabelCoordinates(
  x: number,
  y: number,
  placement: LabelPlacement,
  isMobile: boolean,
): {
  tx: number;
  ty: number;
  anchor: "start" | "middle" | "end";
} {
  const offset = isMobile ? 25 : 27;
  switch (placement) {
    case "top":
      return { tx: x, ty: y - offset, anchor: "middle" };
    case "bottom":
      return { tx: x, ty: y + offset + 10, anchor: "middle" };
    case "left":
      return { tx: x - offset, ty: y + 4, anchor: "end" };
    case "right":
      return { tx: x + offset, ty: y + 4, anchor: "start" };
  }
}

interface ConstellationSvgProps extends ConstellationCanvasProps {
  variant: "desktop" | "mobile";
}

function ConstellationSvg({
  variant,
  centralStar,
  events,
  connections,
  selectedId,
  hoveredId,
  exploredIds = [],
  hasTriadDiscovery = false,
  hasMasteryDiscovery = false,
  shouldAnimateFormation,
  isInteractive,
  onSelect,
  onHover,
  onReset,
  onCoreResonance,
}: ConstellationSvgProps) {
  const shouldReduceMotion = useReducedMotion();
  const nodeRefs = useRef<Record<string, SVGGElement | null>>({});

  const isMobile = variant === "mobile";
  const viewBox = isMobile ? "0 0 400 710" : "0 0 1000 660";
  const corePos = isMobile ? centralStar.mobile : centralStar.desktop;
  const ambientStars = isMobile ? AMBIENT_STARS_MOBILE : AMBIENT_STARS_DESKTOP;
  const activeFocusId = isInteractive ? hoveredId ?? selectedId : null;
  const animateEntrance = shouldAnimateFormation && !shouldReduceMotion;

  const getNodeCoords = (id: string) => {
    if (id === centralStar.id) {
      return { x: corePos.x, y: corePos.y, accentColor: "#F97316" };
    }
    const found = events.find((e) => e.id === id);
    if (!found) return { x: corePos.x, y: corePos.y, accentColor: "#38BDF8" };
    const coords = isMobile
      ? found.constellationPosition.mobile
      : found.constellationPosition.desktop;
    return {
      x: coords.x,
      y: coords.y,
      accentColor: found.constellationPosition.accentColor,
    };
  };

  // On mobile, omit long cross-canvas bridges so the vertical cascade remains legible
  const visibleConnections = isMobile
    ? connections.filter(
        (c) =>
          c.id !== "bridge-8-1" &&
          c.id !== "bridge-2-8" &&
          c.id !== "bridge-3-5",
      )
    : connections;

  const handleStarKeyDown = (
    event: React.KeyboardEvent<SVGGElement>,
    index: number,
    eventId: string,
  ) => {
    if (!isInteractive) return;

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(eventId);
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      onReset();
      return;
    }

    if (
      event.key === "ArrowRight" ||
      event.key === "ArrowDown" ||
      event.key === "ArrowLeft" ||
      event.key === "ArrowUp"
    ) {
      event.preventDefault();
      const delta =
        event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
      const nextIndex = (index + delta + events.length) % events.length;
      const nextEvent = events[nextIndex];
      onSelect(nextEvent.id);
      nodeRefs.current[nextEvent.id]?.focus();
    }
  };

  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={`Interactive constellation map of ${centralStar.name} and its eight confirmed events`}
      className="h-auto w-full select-none overflow-visible"
    >
      <defs>
        {/* Central Newborn Star Corona */}
        <radialGradient id={`core-corona-${variant}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF7ED" stopOpacity="0.98" />
          <stop offset="22%" stopColor="#F97316" stopOpacity="0.72" />
          <stop offset="52%" stopColor="#A855F7" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#05070E" stopOpacity="0" />
        </radialGradient>

        {/* Multi-layer Deep Nebula Wash */}
        <radialGradient id={`nebula-wash-${variant}`} cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.16" />
          <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#05070E" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={`nebula-arm-${variant}`} cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.12" />
          <stop offset="60%" stopColor="#E879F9" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#05070E" stopOpacity="0" />
        </radialGradient>

        {/* Event Star Halos */}
        {events.map((evt) => (
          <radialGradient
            key={evt.id}
            id={`halo-${variant}-${evt.id}`}
            cx="50%"
            cy="50%"
            r="50%"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop
              offset="35%"
              stopColor={evt.constellationPosition.accentColor}
              stopOpacity="0.62"
            />
            <stop
              offset="100%"
              stopColor={evt.constellationPosition.accentColor}
              stopOpacity="0"
            />
          </radialGradient>
        ))}

        {/* Soft Astronomical Glow Filter */}
        <filter
          id={`star-glow-${variant}`}
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
        >
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Depth Layer 1: Dual Nebula Cloud Washes */}
      <ellipse
        cx={corePos.x}
        cy={corePos.y}
        rx={isMobile ? 220 : 450}
        ry={isMobile ? 290 : 285}
        fill={`url(#nebula-wash-${variant})`}
        pointerEvents="none"
      />
      <ellipse
        cx={isMobile ? 260 : 730}
        cy={isMobile ? 420 : 240}
        rx={isMobile ? 160 : 260}
        ry={isMobile ? 200 : 190}
        fill={`url(#nebula-arm-${variant})`}
        pointerEvents="none"
      />

      {/* Depth Layer 2: Astronomical Coordinate Reference Guides */}
      {!isMobile ? (
        <g pointerEvents="none" opacity="0.24">
          <ellipse
            cx={corePos.x}
            cy={corePos.y}
            rx={210}
            ry={148}
            transform={`rotate(-14 ${corePos.x} ${corePos.y})`}
            fill="none"
            stroke="rgba(148,163,184,0.22)"
            strokeWidth="0.75"
            strokeDasharray="3 5"
          />
          <ellipse
            cx={corePos.x}
            cy={corePos.y}
            rx={365}
            ry={245}
            transform={`rotate(-8 ${corePos.x} ${corePos.y})`}
            fill="none"
            stroke="rgba(148,163,184,0.16)"
            strokeWidth="0.75"
          />
          <line
            x1={corePos.x - 410}
            y1={corePos.y}
            x2={corePos.x + 410}
            y2={corePos.y}
            stroke="rgba(148,163,184,0.12)"
            strokeWidth="0.6"
          />
          <line
            x1={corePos.x}
            y1={corePos.y - 290}
            x2={corePos.x}
            y2={corePos.y + 290}
            stroke="rgba(148,163,184,0.12)"
            strokeWidth="0.6"
          />
        </g>
      ) : (
        <g pointerEvents="none" opacity="0.24">
          <line
            x1={corePos.x}
            y1={corePos.y}
            x2={corePos.x}
            y2={668}
            stroke="rgba(148,163,184,0.2)"
            strokeWidth="0.75"
            strokeDasharray="3 6"
          />
          <circle
            cx={corePos.x}
            cy={corePos.y}
            r={80}
            fill="none"
            stroke="rgba(148,163,184,0.18)"
            strokeWidth="0.75"
            strokeDasharray="3 5"
          />
        </g>
      )}

      {/* Depth Layer 3: Subtle Ambient Micro-Stars */}
      <g pointerEvents="none">
        {ambientStars.map((star, idx) => (
          <circle
            key={idx}
            cx={star.cx}
            cy={star.cy}
            r={star.r}
            fill={star.tier === "near" ? "#BAE6FD" : "#E2E8F0"}
            opacity={star.opacity}
            className={star.tier === "near" ? "animate-star-twinkle" : undefined}
            style={
              star.tier === "near"
                ? { animationDelay: `${((idx % 6) * 0.65).toFixed(2)}s` }
                : undefined
            }
          />
        ))}
      </g>

      {/* Depth Layer 4: Progressive Connecting Filaments (Central Star -> Events -> Bridges) */}
      <g pointerEvents="none">
        {visibleConnections.map((conn, idx) => {
          const from = getNodeCoords(conn.from);
          const to = getNodeCoords(conn.to);
          const isHighlighted =
            activeFocusId !== null &&
            (conn.from === activeFocusId || conn.to === activeFocusId);
          const isDimmed = activeFocusId !== null && !isHighlighted;
          const isSelectedCoreLink =
            selectedId !== null &&
            conn.kind === "core-filament" &&
            conn.to === selectedId;

          const activeColor =
            hoveredId === conn.from || selectedId === conn.from
              ? from.accentColor
              : to.accentColor;

          const baseOpacity = conn.kind === "core-filament" ? 0.3 : 0.18;
          const targetOpacity = !shouldAnimateFormation
            ? 0
            : isHighlighted
              ? 0.94
              : isDimmed
                ? 0.08
                : baseOpacity;

          // Core filaments draw outward from AKRITI 4.0 first; outer bridges connect next
          const drawDelay = isInteractive
            ? 0
            : conn.kind === "core-filament"
              ? 0.56 + idx * 0.045
              : 0.96 + (idx - 8) * 0.032;

          return (
            <g key={conn.id}>
              <motion.line
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={isHighlighted ? activeColor : "#94A3B8"}
                strokeDasharray={
                  conn.kind === "constellation-bridge" && !isHighlighted
                    ? "3 4"
                    : undefined
                }
                initial={
                  animateEntrance
                    ? { pathLength: 0, opacity: 0 }
                    : { pathLength: 1, opacity: shouldAnimateFormation ? baseOpacity : 0 }
                }
                animate={{
                  pathLength: shouldAnimateFormation ? 1 : 0,
                  opacity: targetOpacity,
                  strokeWidth: isHighlighted
                    ? isSelectedCoreLink
                      ? 2.2
                      : 1.75
                    : conn.kind === "core-filament"
                      ? 1
                      : 0.85,
                }}
                transition={{
                  pathLength: {
                    duration: isInteractive ? 0.2 : 0.5,
                    delay: drawDelay,
                    ease: COSMIC_EASE,
                  },
                  opacity: { duration: 0.25, delay: isInteractive ? 0 : drawDelay },
                  strokeWidth: { duration: 0.22 },
                }}
                filter={isHighlighted ? `url(#star-glow-${variant})` : undefined}
              />

              {/* Travelling photonic energy pulse along core filaments */}
              {isInteractive && conn.kind === "core-filament" && (
                <line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke={isHighlighted ? "#FFFFFF" : to.accentColor}
                  strokeOpacity={isHighlighted ? 0.72 : 0.28}
                  strokeWidth={isHighlighted ? 1.5 : 0.95}
                  strokeDasharray="6 26"
                  className="animate-filament-flow motion-reduce:hidden"
                />
              )}

              {/* Luminous highlight core along the central-star connection of the selected event */}
              {isSelectedCoreLink && (
                <motion.line
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  stroke="#FFFFFF"
                  strokeWidth={0.9}
                  initial={shouldReduceMotion ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.65 }}
                  transition={{ duration: 0.42, ease: COSMIC_EASE }}
                />
              )}
            </g>
          );
        })}

        {/* Hidden Constellation Triad Alignment Overlay (synchronized with formation) */}
        {hasTriadDiscovery && (() => {
          const p1 = getNodeCoords("periodic-bingo");
          const p2 = getNodeCoords("process-flow-puzzle");
          const p3 = getNodeCoords("chem-imposter");
          return (
            <motion.polygon
              points={`${p1.x},${p1.y} ${p2.x},${p2.y} ${p3.x},${p3.y}`}
              fill="rgba(232, 121, 249, 0.04)"
              stroke="#E879F9"
              strokeOpacity="0.65"
              strokeWidth="1.5"
              strokeDasharray="6 6"
              initial={{ opacity: 0 }}
              animate={shouldAnimateFormation ? { opacity: 1 } : { opacity: 0 }}
              transition={{
                duration: isInteractive ? 0.28 : 0.45,
                delay: isInteractive || shouldReduceMotion ? 0 : 1.05,
                ease: COSMIC_EASE,
              }}
              className="animate-filament-flow motion-reduce:hidden"
            />
          );
        })()}
      </g>

      {/* Step 1: Central Luminous Star — AKRITI 4.0 */}
      <motion.g
        role="button"
        tabIndex={isInteractive ? 0 : -1}
        aria-label={`${centralStar.name} central star — trigger harmonic pulse and reset selection`}
        onClick={() => {
          if (isInteractive) {
            if (onCoreResonance) onCoreResonance();
            else onReset();
          }
        }}
        onKeyDown={(e) => {
          if (isInteractive && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            if (onCoreResonance) onCoreResonance();
            else onReset();
          }
        }}
        initial={animateEntrance ? { opacity: 0, scale: 0.55 } : false}
        animate={
          shouldAnimateFormation
            ? { opacity: 1, scale: 1 }
            : { opacity: 0, scale: 0.55 }
        }
        transition={{ duration: 0.45, ease: COSMIC_EASE }}
        style={{ transformOrigin: `${corePos.x}px ${corePos.y}px` }}
        className={
          isInteractive
            ? "constellation-node cursor-pointer focus:outline-none"
            : "pointer-events-none"
        }
      >
        <circle cx={corePos.x} cy={corePos.y} r={44} fill="transparent" />
        <circle
          cx={corePos.x}
          cy={corePos.y}
          r={isMobile ? 31 : 38}
          fill="none"
          stroke="#38BDF8"
          strokeWidth={1.8}
          className="constellation-focus-ring"
        />

        {/* Pulsing Corona */}
        <motion.circle
          cx={corePos.x}
          cy={corePos.y}
          r={isMobile ? 42 : 54}
          fill={`url(#core-corona-${variant})`}
          animate={shouldReduceMotion ? undefined : stellarPulseAnimate}
          transition={stellarPulseTransition}
          style={{ transformOrigin: `${corePos.x}px ${corePos.y}px` }}
        />

        {/* Subtle Rotating Orbit Ring */}
        <circle
          cx={corePos.x}
          cy={corePos.y}
          r={isMobile ? 24 : 31}
          fill="none"
          stroke="rgba(249,115,22,0.52)"
          strokeWidth="1.05"
          strokeDasharray="4 5"
          className="animate-orbital-spin"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        />
        {hasMasteryDiscovery && (
          <motion.circle
            cx={corePos.x}
            cy={corePos.y}
            r={isMobile ? 33 : 42}
            fill="none"
            stroke="#E879F9"
            strokeOpacity="0.62"
            strokeWidth="1.25"
            strokeDasharray="8 6"
            initial={{ opacity: 0 }}
            animate={shouldAnimateFormation ? { opacity: 1 } : { opacity: 0 }}
            transition={{
              duration: isInteractive ? 0.25 : 0.4,
              delay: isInteractive || shouldReduceMotion ? 0 : 1.05,
              ease: COSMIC_EASE,
            }}
            className="animate-orbital-spin-reverse motion-reduce:hidden"
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
          />
        )}

        {/* Diffraction Star Flare */}
        <path
          d={`M ${corePos.x} ${corePos.y - 21} L ${corePos.x + 4} ${corePos.y - 4} L ${corePos.x + 21} ${corePos.y} L ${corePos.x + 4} ${corePos.y + 4} L ${corePos.x} ${corePos.y + 21} L ${corePos.x - 4} ${corePos.y + 4} L ${corePos.x - 21} ${corePos.y} L ${corePos.x - 4} ${corePos.y - 4} Z`}
          fill="#FFF7ED"
          filter={`url(#star-glow-${variant})`}
        />
        <circle cx={corePos.x} cy={corePos.y} r={6} fill="#F97316" />
        <circle cx={corePos.x} cy={corePos.y} r={3} fill="#FFFFFF" />

        {/* Central Label */}
        <g>
          <rect
            x={corePos.x - 61}
            y={corePos.y + (isMobile ? -56 : 38)}
            width={122}
            height={24}
            rx={6}
            fill="rgba(5, 7, 14, 0.9)"
            stroke="rgba(249, 115, 22, 0.55)"
            strokeWidth="0.95"
          />
          <text
            x={corePos.x}
            y={corePos.y + (isMobile ? -40 : 53.5)}
            textAnchor="middle"
            className="fill-[#F4F6FB] font-display text-[12px] font-bold tracking-[0.14em]"
          >
            {centralStar.name}
          </text>
        </g>
      </motion.g>

      {/* Step 2 & 4: Eight Confirmed Event Stars + Labels */}
      {events.map((evt, index) => {
        const coords = isMobile
          ? evt.constellationPosition.mobile
          : evt.constellationPosition.desktop;
        const { x, y, labelPlacement } = coords;
        const accent = evt.constellationPosition.accentColor;

        const isSelected = isInteractive && selectedId === evt.id;
        const isHovered = isInteractive && hoveredId === evt.id;
        const isEmphasized = isSelected || isHovered;
        const isDimmed =
          isInteractive && selectedId !== null && !isSelected && !isHovered;

        const labelPos = getLabelCoordinates(x, y, labelPlacement, isMobile);
        const estimatedWidth = isMobile
          ? Math.max(122, evt.name.length * 7.8 + 26)
          : Math.max(134, evt.name.length * 8.8 + 34);
        const pillHeight = isMobile ? 24 : 28;
        const pillX =
          labelPos.anchor === "middle"
            ? labelPos.tx - estimatedWidth / 2
            : labelPos.anchor === "end"
              ? labelPos.tx - estimatedWidth + 12
              : labelPos.tx - 12;
        const pillY = labelPos.ty - (isMobile ? 15.5 : 18.5);

        const coreRadius =
          evt.constellationPosition.magnitude === "primary" ? 5.6 : 4.6;
        const starDelay = 0.24 + index * 0.065;
        const labelDelay = 1.05 + index * 0.045;

        return (
          <g
            key={evt.id}
            ref={(el) => {
              nodeRefs.current[evt.id] = el;
            }}
            role="button"
            tabIndex={isInteractive ? 0 : -1}
            aria-pressed={isSelected}
            aria-label={`${evt.name} (${evt.code}) — Select to view event information`}
            onClick={() => {
              if (isInteractive) onSelect(evt.id);
            }}
            onMouseEnter={() => {
              if (isInteractive) onHover(evt.id);
            }}
            onMouseLeave={() => {
              if (isInteractive) onHover(null);
            }}
            onFocus={() => {
              if (isInteractive) onHover(evt.id);
            }}
            onBlur={() => {
              if (isInteractive) onHover(null);
            }}
            onKeyDown={(e) => handleStarKeyDown(e, index, evt.id)}
            className={
              isInteractive
                ? "constellation-node cursor-pointer focus:outline-none"
                : "pointer-events-none"
            }
          >
            {/* Generous Invisible Hit Target (>= 44 CSS px on mobile & desktop) */}
            <circle cx={x} cy={y} r={34} fill="transparent" />
            <circle
              cx={x}
              cy={y}
              r={23}
              fill="none"
              stroke="#38BDF8"
              strokeWidth={1.75}
              className="constellation-focus-ring"
            />

            {/* Star Node */}
            <motion.g
              initial={animateEntrance ? { opacity: 0, scale: 0.3 } : false}
              animate={
                !shouldAnimateFormation
                  ? { opacity: 0, scale: 0.3 }
                  : {
                      opacity: isDimmed ? 0.28 : 1,
                      scale: isEmphasized ? 1.22 : 1,
                    }
              }
              transition={{
                duration: isInteractive ? 0.22 : 0.42,
                delay: isInteractive ? 0 : starDelay,
                ease: COSMIC_EASE,
              }}
              style={{ transformOrigin: `${x}px ${y}px` }}
            >
              {/* Luminous Halo */}
              <circle
                cx={x}
                cy={y}
                r={isSelected ? 32 : isEmphasized ? 27 : 16}
                fill={`url(#halo-${variant}-${evt.id})`}
                opacity={isSelected ? 1 : isEmphasized ? 0.94 : 0.48}
              />

              {/* Expanding cosmic selection ripple pulse */}
              {isSelected && (
                <motion.circle
                  key={`select-ripple-${evt.id}`}
                  cx={x}
                  cy={y}
                  r={14}
                  fill="none"
                  stroke={accent}
                  strokeWidth={1.6}
                  initial={{ scale: 0.7, opacity: 0.92 }}
                  animate={{ scale: 2.3, opacity: 0 }}
                  transition={{ duration: 0.65, ease: COSMIC_EASE }}
                  style={{ transformOrigin: `${x}px ${y}px` }}
                  className="motion-reduce:hidden"
                />
              )}

              {/* Pulsing Outer Corona Ring for Active Selected Star */}
              {isSelected && (
                <motion.circle
                  cx={x}
                  cy={y}
                  r={22}
                  fill="none"
                  stroke={accent}
                  strokeWidth={1.15}
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : CONSTELLATION_SELECTED_RING_ANIMATE
                  }
                  transition={CONSTELLATION_SELECTED_RING_TRANSITION}
                  style={{ transformOrigin: `${x}px ${y}px` }}
                />
              )}

              {/* Explored Session Discovery Ring */}
              {exploredIds.includes(evt.id) && !isSelected && (
                <circle
                  cx={x}
                  cy={y}
                  r={12}
                  fill="none"
                  stroke={accent}
                  strokeOpacity="0.45"
                  strokeWidth="1"
                  strokeDasharray="2 3"
                />
              )}

              {/* Active Selection / Hover Orbit Ring */}
              {(isSelected || isHovered) && (
                <circle
                  cx={x}
                  cy={y}
                  r={17}
                  fill="none"
                  stroke={accent}
                  strokeWidth={isSelected ? 1.65 : 1}
                  strokeDasharray={isSelected ? undefined : "3 3"}
                  opacity={0.95}
                />
              )}

              {/* Subtle 4-Point Diffraction Cross */}
              <path
                d={`M ${x} ${y - 12} L ${x + 2.2} ${y - 2.2} L ${x + 12} ${y} L ${x + 2.2} ${y + 2.2} L ${x} ${y + 12} L ${x - 2.2} ${y + 2.2} L ${x - 12} ${y} L ${x - 2.2} ${y - 2.2} Z`}
                fill={accent}
                opacity={isEmphasized ? 0.98 : 0.72}
                filter={`url(#star-glow-${variant})`}
              />

              {/* Star Core */}
              <circle
                cx={x}
                cy={y}
                r={coreRadius}
                fill="#FFFFFF"
                stroke={accent}
                strokeWidth="1.5"
              />
            </motion.g>

            {/* Step 4: Event Label */}
            <motion.g
              initial={animateEntrance ? { opacity: 0 } : false}
              animate={
                !shouldAnimateFormation
                  ? { opacity: 0 }
                  : {
                      opacity: isDimmed ? 0.36 : isEmphasized || isMobile ? 1 : 0.92,
                    }
              }
              transition={{
                duration: isInteractive ? 0.2 : 0.35,
                delay: isInteractive ? 0 : labelDelay,
              }}
            >
              <rect
                x={pillX}
                y={pillY}
                width={estimatedWidth}
                height={pillHeight}
                rx={7}
                fill={
                  isEmphasized
                    ? "rgba(10, 15, 31, 0.96)"
                    : "rgba(5, 7, 14, 0.88)"
                }
                stroke={isEmphasized ? accent : "rgba(148, 163, 184, 0.36)"}
                strokeWidth={isEmphasized ? 1.2 : 0.85}
              />
              <text
                x={labelPos.tx}
                y={labelPos.ty}
                textAnchor={labelPos.anchor}
                className={
                  isMobile
                    ? "font-sans text-[12px] font-medium tracking-wide"
                    : "font-sans text-[15.5px] font-medium tracking-wide lg:text-[13.5px]"
                }
                fill={isEmphasized ? "#FFFFFF" : "#E2E8F0"}
              >
                {evt.name}
              </text>
            </motion.g>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Responsive Constellation Map wrapper switching cleanly between the wide desktop
 * astronomical chart and the redesigned touch-friendly vertical mobile composition.
 */
export function ConstellationCanvas(props: ConstellationCanvasProps) {
  const selectedEvent =
    props.events.find((evt) => evt.id === props.selectedId) ?? null;

  return (
    <div
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        e.currentTarget.style.setProperty("--cc-px", `${(nx * 8).toFixed(2)}px`);
        e.currentTarget.style.setProperty("--cc-py", `${(ny * 6).toFixed(2)}px`);
        e.currentTarget.style.setProperty("--cc-rx", `${(-ny * 1.3).toFixed(2)}deg`);
        e.currentTarget.style.setProperty("--cc-ry", `${(nx * 1.5).toFixed(2)}deg`);
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.setProperty("--cc-px", "0px");
        e.currentTarget.style.setProperty("--cc-py", "0px");
        e.currentTarget.style.setProperty("--cc-rx", "0deg");
        e.currentTarget.style.setProperty("--cc-ry", "0deg");
      }}
      className="nebula-surface group relative overflow-hidden rounded-2xl p-3 sm:p-5 [perspective:1200px]"
    >
      {/* Subtle reactive nebula ambient glow inside chart frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-12 -z-0 opacity-45 transition-transform duration-300 ease-out motion-reduce:hidden"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(124,58,237,0.16) 0%, rgba(56,189,248,0.08) 42%, transparent 72%)",
          transform: "translate3d(var(--cc-px, 0px), var(--cc-py, 0px), 0)",
        }}
      />

      {/* Subtle Astronomical Corner Telemetry */}
      <div className="relative z-10 mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[var(--accent-blue)] shadow-[0_0_8px_var(--accent-blue)] motion-safe:animate-pulse"
          />
          Chart {"//"} AKRITI-4.0-GENESIS
        </span>
        <span className="whitespace-nowrap">
          {props.hasMasteryDiscovery
            ? "Pattern: 08/08 All Stars Synchronized"
            : props.hasTriadDiscovery
              ? "Triad Aligned · Explore All 8 Stars"
              : props.isInteractive
                ? "Nodes: 01 Core + 08 Events"
                : "Forming Constellation..."}
        </span>
      </div>

      {/* Desktop / Tablet Wide Constellation */}
      <div
        className="relative z-10 hidden transition-transform duration-300 ease-out motion-reduce:!transform-none md:block"
        style={{
          transform:
            "rotateX(var(--cc-rx, 0deg)) rotateY(var(--cc-ry, 0deg)) translate3d(calc(var(--cc-px, 0px) * 0.4), calc(var(--cc-py, 0px) * 0.4), 0)",
        }}
      >
        <ConstellationSvg {...props} variant="desktop" />
      </div>

      {/* Mobile Redesigned Vertical Constellation */}
      <div className="block md:hidden">
        <ConstellationSvg {...props} variant="mobile" />

        {/* Mobile Quick Selection & Jump Bar for effortless access to details */}
        {selectedEvent ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-nebula)]/60 bg-[#0A0F1F]/92 px-3.5 py-2.5">
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-blue)]">
                {selectedEvent.code} Selected
              </p>
              <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                {selectedEvent.name}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {props.onOpenPreview && (
                <button
                  type="button"
                  onClick={(e) => props.onOpenPreview?.(selectedEvent, e.currentTarget)}
                  className="focus-ring-nebula inline-flex min-h-11 items-center gap-1.5 rounded-md border border-[var(--border-nebula)]/70 bg-[var(--accent-purple)]/20 px-3 py-2 font-mono text-[11px] font-medium text-[var(--text-primary)]"
                >
                  <Eye className="h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />
                  <span>Preview</span>
                </button>
              )}
              {props.onScrollToDetails && (
                <button
                  type="button"
                  onClick={props.onScrollToDetails}
                  className="focus-ring-nebula inline-flex min-h-11 items-center gap-1 rounded-md border border-[var(--accent-blue)]/50 bg-[var(--accent-blue)]/15 px-3 py-2 font-mono text-[11px] font-medium text-[var(--text-primary)]"
                >
                  <span>Details</span>
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={props.onReset}
                aria-label="Reset selected event"
                className="focus-ring-nebula inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[#05070E]/80 text-[var(--text-secondary)]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          props.onScrollToDetails && (
            <button
              type="button"
              onClick={props.onScrollToDetails}
              className="focus-ring-nebula mt-3 flex min-h-11 w-full items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[#0A0F1F]/80 px-3.5 py-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-blue)]/50 hover:text-[var(--text-primary)]"
            >
              <span>Tap any star above or jump to Event List</span>
              <ArrowDown className="h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />
            </button>
          )
        )}
      </div>
    </div>
  );
}
