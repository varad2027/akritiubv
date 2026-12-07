"use client";

import type { RefObject } from "react";
import {
  ANOMALY_POS,
  SINGULARITY_POS,
  SPATIAL_EVENTS,
  SPATIAL_SECTORS,
  type InspectedSpatialTarget,
  type SpatialEventNode,
  type SpatialSectorNode,
} from "@/components/home-universe/orreryData";

export interface FilamentBridge {
  id: string;
  fromKey: string;
  toKey: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

interface OrreryFieldSVGProps {
  inspected: InspectedSpatialTarget;
  eclipseMode: boolean;
  wormholeKey: string | null;
  triadCount: number;
  exploredEventIds: readonly string[];
  ambientPulseEventId: string | null;
  weaverAnchor: SpatialEventNode | SpatialSectorNode | null;
  weaverRayRef: RefObject<SVGLineElement | null>;
  bridges: readonly FilamentBridge[];
}

function toX(xPct: number): number {
  return xPct * 10;
}

function toY(yPct: number): number {
  return yPct * 6.2;
}

function buildCurvedPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): string {
  const mx = (x1 + x2) * 0.5;
  const my = (y1 + y2) * 0.5;
  const cx = mx + (y1 - y2) * 0.14;
  const cy = my + (x2 - x1) * 0.08;
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

/**
 * Spatial SVG conduit layer connecting the Central Genesis Singularity
 * to all 8 Event Worlds, 6 Destination Sectors, Eclipse Ley Lines,
 * autonomous ambient whispers, and Quantum Weaver targeting / energy bridges.
 */
export function OrreryFieldSVG({
  inspected,
  eclipseMode,
  wormholeKey,
  triadCount,
  exploredEventIds,
  ambientPulseEventId,
  weaverAnchor,
  weaverRayRef,
  bridges,
}: OrreryFieldSVGProps) {
  const sx = toX(SINGULARITY_POS.xPct);
  const sy = toY(SINGULARITY_POS.yPct);

  const activePoint =
    inspected.kind === "event" || inspected.kind === "sector"
      ? {
          x: toX(inspected.xPct),
          y: toY(inspected.yPct),
          color: inspected.accentColor,
          key: inspected.key,
        }
      : inspected.kind === "anomaly"
        ? {
            x: toX(ANOMALY_POS.xPct),
            y: toY(ANOMALY_POS.yPct),
            color: "#22D3EE",
            key: "anomaly",
          }
        : null;

  const ambientEvent = ambientPulseEventId
    ? SPATIAL_EVENTS.find((e) => e.id === ambientPulseEventId)
    : null;

  return (
    <svg
      viewBox="0 0 1000 620"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
    >
      <defs>
        <linearGradient id="ley-spectrum" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.45" />
          <stop offset="50%" stopColor="#A855F7" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#F97316" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      {/* Concentric Spatial Field Guide Ellipses */}
      {[155, 275, 405].map((rx, idx) => (
        <ellipse
          key={rx}
          cx={sx}
          cy={sy}
          rx={rx}
          ry={rx * 0.57}
          fill="none"
          stroke={eclipseMode ? "#A855F7" : "#38BDF8"}
          strokeOpacity={
            eclipseMode
              ? 0.25 - idx * 0.04
              : triadCount === 3
                ? 0.22 - idx * 0.03
                : 0.1 - idx * 0.02
          }
          strokeWidth={triadCount === 3 ? "1.3" : "0.9"}
          strokeDasharray={idx === 1 ? "5 9" : "3 10"}
          vectorEffect="non-scaling-stroke"
        />
      ))}

      {/* Inner & Outer Event Crescent Arcs */}
      <path
        d={`M ${toX(12)} ${toY(17)} Q ${toX(5)} ${toY(46)} ${toX(12)} ${toY(76)}`}
        fill="none"
        stroke="#38BDF8"
        strokeOpacity={eclipseMode ? "0.26" : "0.13"}
        strokeWidth="1"
        strokeDasharray="3 7"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={`M ${toX(27)} ${toY(22)} Q ${toX(34)} ${toY(49)} ${toX(26)} ${toY(77)}`}
        fill="none"
        stroke="#A855F7"
        strokeOpacity={eclipseMode ? "0.26" : "0.13"}
        strokeWidth="1"
        strokeDasharray="3 7"
        vectorEffect="non-scaling-stroke"
      />

      {/* Ambient Sector Orbit Curves */}
      <path
        d={`M ${toX(72)} ${toY(20)} Q ${toX(66)} ${toY(46)} ${toX(72)} ${toY(72)}`}
        fill="none"
        stroke="#F97316"
        strokeOpacity={eclipseMode ? "0.26" : "0.12"}
        strokeWidth="1"
        strokeDasharray="3 7"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={`M ${toX(86)} ${toY(25)} Q ${toX(93)} ${toY(50)} ${toX(86)} ${toY(76)}`}
        fill="none"
        stroke="#22D3EE"
        strokeOpacity={eclipseMode ? "0.26" : "0.12"}
        strokeWidth="1"
        strokeDasharray="3 7"
        vectorEffect="non-scaling-stroke"
      />

      {/* Explored Event World Illumination Halos on Canvas */}
      {SPATIAL_EVENTS.filter((e) => exploredEventIds.includes(e.id)).map(
        (evt) => (
          <circle
            key={`explored-${evt.id}`}
            cx={toX(evt.xPct)}
            cy={toY(evt.yPct)}
            r="26"
            fill="none"
            stroke={evt.accentColor}
            strokeOpacity="0.45"
            strokeWidth="1.4"
            strokeDasharray="4 4"
            vectorEffect="non-scaling-stroke"
          />
        ),
      )}

      {/* Autonomous Living Cosmos Solar-Wind Whisper */}
      {ambientEvent && (
        <path
          d={buildCurvedPath(
            sx,
            sy,
            toX(ambientEvent.xPct),
            toY(ambientEvent.yPct),
          )}
          fill="none"
          stroke={ambientEvent.accentColor}
          strokeOpacity="0.32"
          strokeWidth="1.4"
          strokeDasharray="8 16"
          vectorEffect="non-scaling-stroke"
          className="animate-filament-flow motion-reduce:hidden"
        />
      )}

      {/* Eclipse Mode Hidden Sacred-Geometry Ley Matrix */}
      {eclipseMode && (
        <g>
          {SPATIAL_EVENTS.map((evt, i) => {
            const partner = SPATIAL_SECTORS[i % SPATIAL_SECTORS.length];
            if (!partner) return null;
            return (
              <path
                key={`ley-${evt.id}`}
                d={buildCurvedPath(
                  toX(evt.xPct),
                  toY(evt.yPct),
                  toX(partner.xPct),
                  toY(partner.yPct),
                )}
                fill="none"
                stroke="url(#ley-spectrum)"
                strokeWidth="1.2"
                strokeDasharray="6 10"
                vectorEffect="non-scaling-stroke"
                className="animate-filament-flow motion-reduce:animate-none"
              />
            );
          })}
        </g>
      )}

      {/* Quantum Weaver Persistent Cross-Node Filament Bridges */}
      {bridges.map((bridge) => {
        const pathD = buildCurvedPath(bridge.x1, bridge.y1, bridge.x2, bridge.y2);
        return (
          <g key={bridge.id}>
            <path
              d={pathD}
              fill="none"
              stroke={bridge.color}
              strokeOpacity="0.48"
              strokeWidth="4.2"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={pathD}
              fill="none"
              stroke="#FEF3C7"
              strokeOpacity="0.92"
              strokeWidth="1.6"
              strokeDasharray="10 12"
              vectorEffect="non-scaling-stroke"
              className="animate-filament-flow motion-reduce:animate-none"
            />
          </g>
        );
      })}

      {/* Live Quantum Weaver Targeting Ray from Anchor A toward Pointer (rAF-driven) */}
      {weaverAnchor && (
        <line
          ref={weaverRayRef}
          x1={toX(weaverAnchor.xPct)}
          y1={toY(weaverAnchor.yPct)}
          x2={sx}
          y2={sy}
          stroke={weaverAnchor.accentColor}
          strokeOpacity="0.72"
          strokeWidth="1.8"
          strokeDasharray="6 6"
          vectorEffect="non-scaling-stroke"
        />
      )}

      {/* Active Singularity -> Inspected Target Energy Conduit */}
      {activePoint && (
        <g>
          <path
            d={buildCurvedPath(sx, sy, activePoint.x, activePoint.y)}
            fill="none"
            stroke={activePoint.color}
            strokeOpacity={wormholeKey === activePoint.key ? "0.55" : "0.3"}
            strokeWidth={wormholeKey === activePoint.key ? "6" : "4"}
            vectorEffect="non-scaling-stroke"
          />
          <path
            d={buildCurvedPath(sx, sy, activePoint.x, activePoint.y)}
            fill="none"
            stroke={activePoint.color}
            strokeOpacity="0.95"
            strokeWidth={wormholeKey === activePoint.key ? "2.4" : "1.8"}
            strokeDasharray="12 18"
            vectorEffect="non-scaling-stroke"
            className="animate-filament-flow motion-reduce:animate-none"
          />
          <circle
            cx={activePoint.x}
            cy={activePoint.y}
            r="22"
            fill="none"
            stroke={activePoint.color}
            strokeOpacity="0.6"
            strokeWidth="1.4"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      )}
    </svg>
  );
}
