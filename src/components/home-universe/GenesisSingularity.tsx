"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { Zap } from "lucide-react";

interface GenesisSingularityProps {
  ignitionStage: number;
  flareActive: boolean;
  eclipseMode: boolean;
  triadCount: number;
  exploredCount: number;
  totalEventsCount: number;
  activeAccent: string;
  isSelected: boolean;
  onIgnite: (e: MouseEvent<HTMLButtonElement>) => void;
  onInspect: () => void;
}

interface PlasmaMote {
  angle: number;
  orbitRadius: number;
  speed: number;
  size: number;
  alpha: number;
  tilt: number;
  hueIndex: number;
}

function hexToRgb(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "56, 189, 248";
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return "56, 189, 248";
  }
  return `${r}, ${g}, ${b}`;
}

/**
 * Evolved Living Genesis Singularity (`AKRITI 4.0 // NEBULA GENESIS`).
 * Pairs an embedded GPU-friendly Canvas plasma accretion field (organic breathing
 * corona, orbiting embers, harmonic shockwave rings) with crisp SVG vector orbits
 * and 8-segment exploration progress arc. Respects prefers-reduced-motion cleanly.
 */
export function GenesisSingularity({
  ignitionStage,
  flareActive,
  eclipseMode,
  triadCount,
  exploredCount,
  totalEventsCount,
  activeAccent,
  isSelected,
  onIgnite,
  onInspect,
}: GenesisSingularityProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const liveStateRef = useRef({
    ignitionStage,
    flareActive,
    eclipseMode,
    triadCount,
    accentRgb: hexToRgb(activeAccent),
  });

  useEffect(() => {
    liveStateRef.current = {
      ignitionStage,
      flareActive,
      eclipseMode,
      triadCount,
      accentRgb: hexToRgb(activeAccent),
    };
  }, [activeAccent, eclipseMode, flareActive, ignitionStage, triadCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const size = 340;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const motes: PlasmaMote[] = Array.from({ length: 44 }, (_, i) => ({
      angle: (i / 44) * Math.PI * 2 + (i % 3) * 0.4,
      orbitRadius: 48 + (i % 7) * 14 + (i % 2) * 5,
      speed: (i % 2 === 0 ? 1 : -0.82) * (0.28 + (i % 5) * 0.08),
      size: 1.1 + (i % 3) * 0.7,
      alpha: 0.35 + (i % 4) * 0.14,
      tilt: 0.56 + (i % 4) * 0.11,
      hueIndex: i % 3,
    }));

    const drawFrame = (timeSec: number, dtSec: number) => {
      const {
        ignitionStage: stage,
        flareActive: flare,
        eclipseMode: eclipse,
        triadCount: triad,
        accentRgb,
      } = liveStateRef.current;

      ctx.clearRect(0, 0, size, size);
      const cx = size * 0.5;
      const cy = size * 0.5;

      const breath = 1 + Math.sin(timeSec * 1.4) * 0.045;
      const chargeBoost = 1 + stage * 0.11 + (flare ? 0.35 : 0);

      // Soft multilayer radial plasma glow
      const glowRadius = 112 * breath * Math.min(1.38, chargeBoost);
      const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, glowRadius);
      halo.addColorStop(0, "rgba(255, 251, 235, 0.92)");
      halo.addColorStop(0.22, flare ? "rgba(251, 146, 60, 0.72)" : `rgba(${accentRgb}, 0.52)`);
      halo.addColorStop(0.55, eclipse ? "rgba(168, 85, 247, 0.28)" : "rgba(124, 58, 237, 0.18)");
      halo.addColorStop(1, "rgba(4, 6, 14, 0)");

      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      // Dynamic solar wind shock ring
      const pulsePhase = (timeSec * (flare ? 1.45 : 0.42)) % 1;
      const ringR = 34 + pulsePhase * (flare ? 132 : 106);
      const ringAlpha = (1 - pulsePhase) * (flare ? 0.58 : 0.22 + triad * 0.05);
      ctx.strokeStyle = `rgba(${accentRgb}, ${ringAlpha.toFixed(3)})`;
      ctx.lineWidth = flare ? 2 : 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
      ctx.stroke();

      // Orbiting accretion plasma embers
      const speedMult = flare ? 2.8 : 1 + stage * 0.32 + triad * 0.18;
      for (const m of motes) {
        m.angle += m.speed * speedMult * dtSec;
        const r = m.orbitRadius * (flare ? 1.09 : 1);
        const mx = cx + Math.cos(m.angle) * r;
        const my = cy + Math.sin(m.angle) * r * m.tilt;

        const color =
          m.hueIndex === 0
            ? accentRgb
            : m.hueIndex === 1
              ? "249, 115, 22"
              : "232, 121, 249";

        ctx.fillStyle = `rgba(${color}, ${Math.min(0.92, m.alpha + (flare ? 0.28 : 0)).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(mx, my, m.size, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (motionQuery.matches) {
      drawFrame(0, 0);
      return;
    }

    let rafId: number | null = null;
    let lastTs = performance.now();

    const loop = (now: number) => {
      if (document.hidden) {
        rafId = null;
        return;
      }
      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      drawFrame(now / 1000, dtSec);
      rafId = window.requestAnimationFrame(loop);
    };

    const startOrStop = () => {
      if (motionQuery.matches || document.hidden) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        drawFrame(0, 0);
      } else if (rafId === null) {
        lastTs = performance.now();
        rafId = window.requestAnimationFrame(loop);
      }
    };

    startOrStop();
    document.addEventListener("visibilitychange", startOrStop);
    motionQuery.addEventListener("change", startOrStop);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", startOrStop);
      motionQuery.removeEventListener("change", startOrStop);
    };
  }, []);

  const stageLabels = [
    "ORIGIN SINGULARITY",
    "STAGE 01 // IGNITION",
    "STAGE 02 // PLASMA SHEAR",
    "CRITICAL // COLLAPSE FLARE",
  ];
  const currentLabel = stageLabels[Math.min(ignitionStage, 3)] ?? stageLabels[0];
  const coreScale =
    flareActive ? 1.14 : 1 + Math.min(ignitionStage, 3) * 0.04 + triadCount * 0.014;

  // 8-segment outer arc tracking confirmed event explorations visually on the core!
  const segments = Math.max(1, totalEventsCount);

  return (
    <div
      className="relative flex flex-col items-center justify-center select-none"
      style={{
        transform: `scale(${coreScale})`,
        transition: "transform 440ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    >
      {/* Living Plasma Corona Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[270px] w-[270px] lg:h-[320px] lg:w-[320px]"
      />

      {/* Precision SVG Vector Accretion & Exploration Progress Rings */}
      <svg
        viewBox="0 0 260 260"
        aria-hidden="true"
        className="pointer-events-none relative z-10 h-48 w-48 lg:h-60 lg:w-60 overflow-visible"
      >
        <defs>
          <radialGradient id="genesis-core-plasma" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="32%" stopColor="#FED7AA" stopOpacity="0.92" />
            <stop offset="62%" stopColor="#F97316" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#050814" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* 8-Segment Festival Exploration Progress Halo */}
        {Array.from({ length: segments }).map((_, i) => {
          const gapDeg = 6;
          const segDeg = 360 / segments - gapDeg;
          const startDeg = -90 + i * (360 / segments) + gapDeg / 2;
          const endDeg = startDeg + segDeg;
          const rad = Math.PI / 180;
          const r = 122;
          const x1 = 130 + r * Math.cos(startDeg * rad);
          const y1 = 130 + r * Math.sin(startDeg * rad);
          const x2 = 130 + r * Math.cos(endDeg * rad);
          const y2 = 130 + r * Math.sin(endDeg * rad);
          const lit = i < exploredCount;
          return (
            <path
              key={i}
              d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} A ${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`}
              fill="none"
              stroke={lit ? "#38BDF8" : activeAccent}
              strokeOpacity={lit ? "0.85" : "0.22"}
              strokeWidth={lit ? "2.6" : "1.2"}
              strokeLinecap="round"
            />
          );
        })}

        {/* Counter-rotating orbital ellipses */}
        <g
          className="origin-center animate-[spin_28s_linear_infinite_reverse] motion-reduce:animate-none"
          style={{ transformOrigin: "130px 130px" }}
        >
          <ellipse
            cx="130"
            cy="130"
            rx="102"
            ry="48"
            transform="rotate(-24 130 130)"
            fill="none"
            stroke="#38BDF8"
            strokeOpacity={ignitionStage >= 1 ? "0.65" : "0.35"}
            strokeWidth="1.4"
          />
        </g>

        <g
          className="origin-center animate-[spin_19s_linear_infinite] motion-reduce:animate-none"
          style={{ transformOrigin: "130px 130px" }}
        >
          <ellipse
            cx="130"
            cy="130"
            rx="92"
            ry="42"
            transform="rotate(34 130 130)"
            fill="none"
            stroke="#E879F9"
            strokeOpacity={ignitionStage >= 2 ? "0.72" : "0.38"}
            strokeWidth="1.3"
          />
        </g>

        {/* Central Four-Point Stellar Ignition Core */}
        <circle cx="130" cy="130" r="46" fill="url(#genesis-core-plasma)" />
        <path
          d="M130 84 Q134 126 176 130 Q134 134 130 176 Q126 134 84 130 Q126 126 130 84 Z"
          fill="#FFF7ED"
          opacity={flareActive ? "1" : "0.96"}
        />
        <circle cx="130" cy="130" r="9" fill="#FFFFFF" />
      </svg>

      {/* Interactive Center Singularity Trigger */}
      <button
        type="button"
        onClick={onIgnite}
        onFocus={onInspect}
        onMouseEnter={onInspect}
        data-plate-focus="true"
        aria-label={`Genesis Singularity Core — ${currentLabel}. Activate to charge and trigger flare.`}
        className={`focus-ring-nebula group absolute inset-0 z-20 m-auto h-32 w-32 rounded-full border transition-all duration-300 cursor-pointer flex items-center justify-center ${
          isSelected
            ? "border-orange-300/65 bg-orange-400/5 shadow-[0_0_40px_rgba(249,115,22,0.45)]"
            : "border-transparent hover:border-white/25 hover:bg-white/[0.03]"
        }`}
      >
        <span className="sr-only">Charge Central Genesis Singularity</span>
      </button>

      {/* Live Stage Telemetry Pill */}
      <div className="pointer-events-none relative z-20 -mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#050814]/85 px-3 py-1 backdrop-blur-md">
        <Zap className="h-3 w-3 text-orange-400" aria-hidden="true" />
        <span className="font-mono text-[10px] tracking-[0.18em] uppercase text-white/90">
          {currentLabel}
        </span>
      </div>
    </div>
  );
}
