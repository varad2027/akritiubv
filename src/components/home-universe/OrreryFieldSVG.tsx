"use client";

import {
  ANOMALY_POS,
  SINGULARITY_POS,
  SPATIAL_EVENTS,
  SPATIAL_SECTORS,
  type InspectedSpatialTarget,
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
 * and Quantum Weaver energy bridges.
 */
export function OrreryFieldSVG({
  inspected,
  eclipseMode,
  wormholeKey,
  triadCount,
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

      {/* Concentric Spatial Field Guide Rings around Singularity */}
      {[145, 255, 375].map((rx, idx) => (
        <ellipse
          key={rx}
          cx={sx}
          cy={sy}
          rx={rx}
          ry={rx * 0.58}
          fill="none"
          stroke={eclipseMode ? "#A855F7" : "#38BDF8"}
          strokeOpacity={
            eclipseMode
              ? 0.24 - idx * 0.04
              : triadCount === 3
                ? 0.22 - idx * 0.03
                : 0.11 - idx * 0.02
          }
          strokeWidth={triadCount === 3 ? "1.3" : "0.9"}
          strokeDasharray={idx === 1 ? "5 9" : "3 10"}
          vectorEffect="non-scaling-stroke"
        />
      ))}

      {/* Faint constellation web linking adjacent Event Worlds */}
      {SPATIAL_EVENTS.slice(0, -1).map((evt, idx) => {
        const next = SPATIAL_EVENTS[idx + 1];
        if (!next) return null;
        return (
          <line
            key={`evt-web-${evt.id}`}
            x1={toX(evt.xPct)}
            y1={toY(evt.yPct)}
            x2={toX(next.xPct)}
            y2={toY(next.yPct)}
            stroke="#38BDF8"
            strokeOpacity={eclipseMode ? "0.28" : "0.14"}
            strokeWidth="1"
            strokeDasharray="3 6"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}

      {/* Faint orbital spine linking adjacent Destination Sectors */}
      {SPATIAL_SECTORS.slice(0, -1).map((sec, idx) => {
        const next = SPATIAL_SECTORS[idx + 1];
        if (!next) return null;
        return (
          <line
            key={`sec-web-${sec.id}`}
            x1={toX(sec.xPct)}
            y1={toY(sec.yPct)}
            x2={toX(next.xPct)}
            y2={toY(next.yPct)}
            stroke="#A855F7"
            strokeOpacity={eclipseMode ? "0.32" : "0.15"}
            strokeWidth="1"
            strokeDasharray="3 6"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}

      {/* Ambient radial tether traces from Singularity */}
      {SPATIAL_SECTORS.map((sec) => (
        <line
          key={`tether-${sec.id}`}
          x1={sx}
          y1={sy}
          x2={toX(sec.xPct)}
          y2={toY(sec.yPct)}
          stroke={sec.accentColor}
          strokeOpacity={eclipseMode ? "0.24" : "0.09"}
          strokeWidth="0.9"
          vectorEffect="non-scaling-stroke"
        />
      ))}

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
              strokeOpacity="0.45"
              strokeWidth="4"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={pathD}
              fill="none"
              stroke="#FEF3C7"
              strokeOpacity="0.9"
              strokeWidth="1.6"
              strokeDasharray="10 12"
              vectorEffect="non-scaling-stroke"
              className="animate-filament-flow motion-reduce:animate-none"
            />
          </g>
        );
      })}

      {/* Active Singularity -> Inspected Target Energy Beam */}
      {activePoint && (
        <g>
          <path
            d={buildCurvedPath(sx, sy, activePoint.x, activePoint.y)}
            fill="none"
            stroke={activePoint.color}
            strokeOpacity={wormholeKey === activePoint.key ? "0.55" : "0.32"}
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
            r="16"
            fill="none"
            stroke={activePoint.color}
            strokeOpacity="0.55"
            strokeWidth="1.4"
            vectorEffect="non-scaling-stroke"
          />
        </g>
      )}
    </svg>
  );
}
