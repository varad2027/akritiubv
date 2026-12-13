"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  COSMIC_ENV_EVENT,
  COSMIC_ENVIRONMENT_PROFILES,
  COSMIC_PULSE_EVENT,
  COSMIC_WARP_EVENT,
  GRAVITY_WELL_EVENT,
  INTRO_COMPLETE_EVENT,
  LAUNCH_STREAK_EVENT,
  type CosmicEnvironmentEventDetail,
  type CosmicPulseEventDetail,
  type CosmicWarpEventDetail,
  type GravityWellEventDetail,
  type LaunchStreakEventDetail,
  type RouteTransitionMode,
  type RouteTransitionPhase,
} from "@/lib/motion";

interface Particle {
  x: number;
  y: number;
  radius: number;
  depth: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  vx: number;
  vy: number;
  color: string;
  kind: "star" | "dust";
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
  color: string;
}

function hexToRgbTuple(hex?: string): string {
  if (!hex || !hex.startsWith("#")) return "56, 189, 248";
  const normalized = hex.slice(1);
  if (normalized.length === 3) {
    const r = Number.parseInt(normalized[0] + normalized[0], 16);
    const g = Number.parseInt(normalized[1] + normalized[1], 16);
    const b = Number.parseInt(normalized[2] + normalized[2], 16);
    return Number.isNaN(r) ? "56, 189, 248" : `${r}, ${g}, ${b}`;
  }
  if (normalized.length === 6) {
    const r = Number.parseInt(normalized.slice(0, 2), 16);
    const g = Number.parseInt(normalized.slice(2, 4), 16);
    const b = Number.parseInt(normalized.slice(4, 6), 16);
    return Number.isNaN(r) ? "56, 189, 248" : `${r}, ${g}, ${b}`;
  }
  return "56, 189, 248";
}

interface EnergyTrail {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  life: number;
  maxLife: number;
  color: string;
}

interface StellarFlare {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  maxRadius: number;
  color: string;
}

interface PulseWave {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  maxRadius: number;
  color: string;
}

interface BurstSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

const PARTICLE_PALETTE = [
  "244, 246, 251", // starlight white
  "226, 232, 240", // cool silver
  "56, 189, 248",  // electric blue
  "168, 85, 247",  // violet haze
  "232, 121, 249", // nebula magenta
  "249, 115, 22",  // subtle warm stellar core speck
] as const;

function createParticles(width: number, height: number): Particle[] {
  const area = width * height;
  const isCompactViewport = width < 768;
  const count = isCompactViewport
    ? Math.min(58, Math.max(36, Math.floor(area / 10000)))
    : Math.min(156, Math.max(68, Math.floor(area / 11500)));
  const particles: Particle[] = [];

  for (let i = 0; i < count; i++) {
    const roll = Math.random();

    // 24% gentle floating cosmic dust motes (Layer 3)
    if (roll > 0.76) {
      const depth = 0.3 + Math.random() * 0.48;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: 1.5 + Math.random() * 1.5,
        depth,
        baseAlpha: 0.12 + Math.random() * 0.18,
        twinkleSpeed: 0.45 + Math.random() * 0.55,
        twinklePhase: Math.random() * Math.PI * 2,
        vx: (Math.random() - 0.5) * 0.14 * depth,
        vy: (-0.045 - Math.random() * 0.08) * depth,
        color:
          Math.random() > 0.5 ? PARTICLE_PALETTE[3] : PARTICLE_PALETTE[2],
        kind: "dust",
      });
      continue;
    }

    // Tiered deep-space starfield (Layer 1: far micro, mid distant, bright foreground)
    const tierRoll = Math.random();
    let depth = 0.25;
    let radius = 0.7 + Math.random() * 0.55;
    let baseAlpha = 0.28 + Math.random() * 0.28;
    let color: string = PARTICLE_PALETTE[0];

    if (tierRoll > 0.85) {
      depth = 0.92;
      radius = 1.65 + Math.random() * 1.05;
      baseAlpha = 0.65 + Math.random() * 0.32;
      const colorRoll = Math.random();
      if (colorRoll > 0.82) color = PARTICLE_PALETTE[5];
      else if (colorRoll > 0.48) color = PARTICLE_PALETTE[2];
      else if (colorRoll > 0.22) color = PARTICLE_PALETTE[3];
    } else if (tierRoll > 0.48) {
      depth = 0.56;
      radius = 1.05 + Math.random() * 0.65;
      baseAlpha = 0.4 + Math.random() * 0.32;
      color = Math.random() > 0.62 ? PARTICLE_PALETTE[2] : PARTICLE_PALETTE[1];
    }

    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius,
      depth,
      baseAlpha,
      twinkleSpeed: 0.55 + Math.random() * 1.15,
      twinklePhase: Math.random() * Math.PI * 2,
      vx: (Math.random() - 0.5) * 0.16 * depth,
      vy: (-0.055 - Math.random() * 0.1) * depth,
      color,
      kind: "star",
    });
  }

  return particles;
}

function createEnergyTrail(width: number, height: number): EnergyTrail {
  const palette = ["56, 189, 248", "168, 85, 247", "232, 121, 249"];
  const dir = Math.random() > 0.5 ? 1 : -1;
  return {
    x: dir === 1 ? width * (0.05 + Math.random() * 0.45) : width * (0.5 + Math.random() * 0.45),
    y: height * (0.15 + Math.random() * 0.72),
    vx: dir * (1.2 + Math.random() * 1.4),
    vy: -0.35 - Math.random() * 0.55,
    length: 44 + Math.random() * 48,
    life: 0,
    maxLife: 72 + Math.random() * 38,
    color: palette[Math.floor(Math.random() * palette.length)],
  };
}

function createShootingStar(width: number, height: number): ShootingStar {
  const fromLeft = Math.random() > 0.35;
  const startX = fromLeft
    ? width * (0.08 + Math.random() * 0.55)
    : width * (0.45 + Math.random() * 0.48);
  const startY = height * (0.04 + Math.random() * 0.34);
  const speed = 7.5 + Math.random() * 4.5;
  const angle = fromLeft ? 0.42 + Math.random() * 0.28 : 2.45 + Math.random() * 0.25;

  return {
    x: startX,
    y: startY,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    length: 68 + Math.random() * 52,
    life: 0,
    maxLife: 38 + Math.random() * 20,
    color: Math.random() > 0.45 ? "56, 189, 248" : "244, 246, 251",
  };
}

function wrapCoordinate(value: number, max: number): number {
  if (max <= 0) return 0;
  return ((value % max) + max) % max;
}

/**
 * Persistent lightweight Canvas 2D starfield, cosmic dust, occasional shooting stars,
 * depth parallax, and route-transition warp acceleration.
 * Automatically renders static and disables shooting stars / pointer tracking / warp
 * under `prefers-reduced-motion: reduce`, and skips expensive pointer tracking on mobile.
 */
export function CosmicParticles() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isEditorialHome = pathname === "/";
  const isEditorialHomeRef = useRef(isEditorialHome);

  useEffect(() => {
    isEditorialHomeRef.current = isEditorialHome;
  }, [isEditorialHome]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia("(pointer: fine)");
    let prefersReducedMotion = motionQuery.matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles = createParticles(width, height);
    let shootingStars: ShootingStar[] = [];
    let energyTrails: EnergyTrail[] = [];
    let stellarFlares: StellarFlare[] = [];
    let pulseWaves: PulseWave[] = [];
    let burstSparks: BurstSpark[] = [];
    let meteorShowerRemaining = 0;
    let nextMeteorInShowerAt = 0;

    let nextShootingStarAt = performance.now() + 2600 + Math.random() * 2600;
    let nextEnergyTrailAt = performance.now() + 1800 + Math.random() * 2400;
    let nextStellarFlareAt = performance.now() + 8500 + Math.random() * 6500;
    let nextCosmicPulseAt = performance.now() + 14000 + Math.random() * 9000;
    let nextMeteorShowerAt = performance.now() + 22000 + Math.random() * 14000;

    let rafId: number | null = null;
    let lastTime = performance.now();

    // Pointer & Scroll state (desktop fine pointer only for pointer)
    let targetPointerX = 0;
    let targetPointerY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let scrollY = window.scrollY;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    // Warp impulse state triggered during route & section transitions
    let warpStart = 0;
    let warpDuration = 0;
    let warpMode: Exclude<RouteTransitionMode, "idle"> = "to-event";
    let warpPhase: Exclude<RouteTransitionPhase, "idle"> = "entering";
    let warpOriginX = 0.5;
    let warpOriginY = 0.5;
    let warpDirectionSign: -1 | 1 = 1;
    let warpAccentRgb = "56, 189, 248";

    // Environmental State & Gravitational Distortion Field (Director-driven)
    let targetEnvLuminosity = COSMIC_ENVIRONMENT_PROFILES.awakening.luminosity;
    let envLuminosity = targetEnvLuminosity;
    let targetEnvDriftScalar = COSMIC_ENVIRONMENT_PROFILES.awakening.driftScalar;
    let envDriftScalar = targetEnvDriftScalar;
    let targetEnvTwinkleScalar = COSMIC_ENVIRONMENT_PROFILES.awakening.twinkleScalar;
    let envTwinkleScalar = targetEnvTwinkleScalar;

    let gravityActive = false;
    let gravityNormX = 0.5;
    let gravityNormY = 0.5;
    let gravityStrength = 0;
    let gravityRadius = 220;
    let gravityAccentRgb = "56, 189, 248";

    let constellationShiftLife = 0;
    let constellationShiftMaxLife = 135;
    let constellationShiftRgb = "168, 85, 247";

    let launchStreakActive = false;
    let launchStreakIntensity = 0;
    let targetLaunchStreakIntensity = 0;
    let launchStreakPhase: LaunchStreakEventDetail["phase"] = "idle";
    let launchOriginX = 0.64;
    let launchOriginY = 0.72;

    const allowPointerParallax = () =>
      !prefersReducedMotion &&
      finePointerQuery.matches &&
      width >= 1024;

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = createParticles(width, height);
      if (!allowPointerParallax()) {
        targetPointerX = 0;
        targetPointerY = 0;
        pointerX = 0;
        pointerY = 0;
      }
    };

    const drawFrame = (now: number, staticMode: boolean) => {
      const dt = Math.min(48, Math.max(8, now - lastTime));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      if (!staticMode && allowPointerParallax()) {
        pointerX += (targetPointerX - pointerX) * 0.055;
        pointerY += (targetYClamp(targetPointerY) - pointerY) * 0.055;
      } else {
        pointerX = 0;
        pointerY = 0;
      }

      if (!staticMode) {
        const scrollDelta = scrollY - lastScrollY;
        lastScrollY = scrollY;
        scrollVelocity = scrollVelocity * 0.84 + scrollDelta * 0.16;
      } else {
        scrollVelocity = 0;
      }
      const clampedScrollTrail = Math.max(-14, Math.min(14, scrollVelocity * 0.65));

      // Compute active warp factor in [0, 1]
      let warpIntensity = 0;
      if (!staticMode && warpDuration > 0) {
        const elapsed = now - warpStart;
        if (elapsed < warpDuration) {
          const progress = Math.max(0, Math.min(1, elapsed / warpDuration));
          if (warpPhase === "outgoing") {
            warpIntensity = 0.35 + 0.65 * Math.pow(progress, 0.55);
          } else {
            // Peak quickly right at route mount and glide into ambient cosmos
            warpIntensity = Math.sin(Math.PI * Math.pow(progress, 0.56));
          }
        } else {
          warpDuration = 0;
        }
      }

      const centerX = width * warpOriginX;
      const centerY = height * warpOriginY;
      const viewportCenterX = width * 0.5;
      const viewportCenterY = height * 0.5;
      const timeSeconds = now * 0.001;
      const maxStreak = width < 768 ? 78 : 138;
      const pointerStrength = allowPointerParallax() ? 1 : 0;
      const isActiveWarp = !staticMode && warpIntensity > 0.05;
      const isNudgingWarp = !staticMode && warpIntensity > 0.01;
      const scrollParallaxOffset = scrollY * 0.09;

      if (!staticMode) {
        envLuminosity += (targetEnvLuminosity - envLuminosity) * 0.04;
        envDriftScalar += (targetEnvDriftScalar - envDriftScalar) * 0.04;
        envTwinkleScalar += (targetEnvTwinkleScalar - envTwinkleScalar) * 0.04;
        launchStreakIntensity +=
          (targetLaunchStreakIntensity - launchStreakIntensity) *
          (launchStreakPhase === "liftoff" ? 0.14 : 0.1);
        if (!launchStreakActive && launchStreakIntensity < 0.008) {
          launchStreakIntensity = 0;
        }
      }

      const wellX = gravityNormX * width;
      const wellY = gravityNormY * height;
      const wellRadiusSq = gravityRadius * gravityRadius;
      const hasGravityWell = !staticMode && !isActiveWarp && gravityActive && gravityStrength > 0.05;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const isWarpParticipant = p.depth > 0.45 && p.kind === "star";

        if (!staticMode) {
          const stepScale = dt * 0.06 * envDriftScalar;
          let extraDx = 0;
          let extraDy = 0;
          if (
            launchStreakIntensity > 0.02 &&
            (launchStreakPhase === "gravity-collapse" || launchStreakPhase === "charging")
          ) {
            const ox = launchOriginX * width;
            const oy = launchOriginY * height;
            const dx = ox - p.x;
            const dy = oy - p.y;
            const dist = Math.hypot(dx, dy);
            const pullRadius = launchStreakPhase === "gravity-collapse" ? 560 : 380;
            if (dist > 22 && dist < pullRadius) {
              const normX = dx / dist;
              const normY = dy / dist;
              const strength = launchStreakPhase === "gravity-collapse" ? 1.55 : 0.95;
              // Radial gravitational infall + tangential accretion swirl
              const radial = strength * launchStreakIntensity * p.depth;
              const swirl = radial * 0.48;
              extraDx = (normX * radial - normY * swirl) * (dt * 0.08);
              extraDy = (normY * radial + normX * swirl) * (dt * 0.08);
            }
          } else if (launchStreakIntensity > 0.02 && launchStreakPhase === "protostar-jets") {
            const ox = launchOriginX * width;
            const oy = launchOriginY * height;
            const dx = p.x - ox;
            const dy = p.y - oy;
            const dist = Math.max(16, Math.hypot(dx, dy));
            if (Math.abs(dx) < width * 0.14 && Math.abs(dy) > 24) {
              // Polar jet acceleration along vertical rotation axis
              extraDy = Math.sign(dy) * dt * 0.24 * launchStreakIntensity * (0.5 + p.depth);
            } else if (dist < 420) {
              // Equatorial disk continues orbiting around protostar
              const tangX = -dy / dist;
              const tangY = dx / dist;
              extraDx = (tangX * 0.9 - (dx / dist) * 0.35) * launchStreakIntensity * p.depth * (dt * 0.07);
              extraDy = (tangY * 0.9 - (dy / dist) * 0.35) * launchStreakIntensity * p.depth * (dt * 0.07);
            }
          } else if (
            launchStreakIntensity > 0.02 &&
            (launchStreakPhase === "fusion-radiance" || launchStreakPhase === "supernova-gateway")
          ) {
            const ox = launchOriginX * width;
            const oy = launchOriginY * height;
            const dx = p.x - ox;
            const dy = p.y - oy;
            const dist = Math.max(24, Math.hypot(dx, dy));
            const radiancePush = dt * 0.28 * launchStreakIntensity * (0.35 + p.depth);
            extraDx = (dx / dist) * radiancePush;
            extraDy = (dy / dist) * radiancePush;
          } else if (launchStreakIntensity > 0.01 && launchStreakPhase === "liftoff") {
            extraDy = dt * 0.48 * launchStreakIntensity * (0.4 + p.depth * 1.15);
          }
          p.x = wrapCoordinate(p.x + p.vx * stepScale + extraDx, width);
          p.y = wrapCoordinate(p.y + p.vy * stepScale + extraDy, height);

          if (isNudgingWarp && isWarpParticipant) {
            if (warpMode === "to-event") {
              const dx = p.x - centerX;
              const dy = p.y - centerY;
              const radialFactor =
                warpPhase === "outgoing"
                  ? -0.042 * warpIntensity * p.depth
                  : 0.088 * warpIntensity * p.depth;
              p.x = wrapCoordinate(p.x + dx * radialFactor, width);
              p.y = wrapCoordinate(p.y + dy * radialFactor, height);
            } else if (warpMode === "between-events") {
              const dx = p.x - viewportCenterX;
              const dy = p.y - viewportCenterY;
              const rot = warpDirectionSign * 0.046 * warpIntensity * p.depth;
              const radial =
                warpPhase === "outgoing"
                  ? -0.024 * warpIntensity * p.depth
                  : 0.032 * warpIntensity * p.depth;
              p.x = wrapCoordinate(p.x + dx * radial - dy * rot, width);
              p.y = wrapCoordinate(p.y + dy * radial + dx * rot, height);
            } else if (warpMode === "to-home") {
              const dx = p.x - viewportCenterX;
              const dy = p.y - viewportCenterY;
              const radialFactor =
                warpPhase === "outgoing"
                  ? -0.095 * warpIntensity * p.depth
                  : 0.042 * warpIntensity * p.depth;
              p.x = wrapCoordinate(p.x + dx * radialFactor, width);
              p.y = wrapCoordinate(p.y + dy * radialFactor, height);
            } else if (warpMode === "to-section") {
              p.y = wrapCoordinate(
                p.y - 2.1 * warpIntensity * p.depth,
                height,
              );
            }
          }
        }

        const parallaxX = pointerStrength !== 0 ? pointerX * p.depth * 28 : 0;
        const parallaxY =
          (pointerStrength !== 0 ? pointerY * p.depth * 20 : 0) -
          scrollParallaxOffset * p.depth;

        let drawX = wrapCoordinate(p.x + parallaxX, width);
        let drawY = wrapCoordinate(p.y + parallaxY, height);

        let gravityBoost = 0;
        if (hasGravityWell && p.depth > 0.36) {
          const gdx = wellX - drawX;
          const gdy = wellY - drawY;
          const gDistSq = gdx * gdx + gdy * gdy;
          if (gDistSq > 16 && gDistSq < wellRadiusSq) {
            const gDist = Math.sqrt(gDistSq);
            const falloff = 1 - gDist / gravityRadius;
            const pull = falloff * falloff * gravityStrength * p.depth * 14;
            const invG = 1 / gDist;
            // Radial inward curve + delicate orbital shear
            drawX += gdx * invG * pull - gdy * invG * pull * 0.36;
            drawY += gdy * invG * pull + gdx * invG * pull * 0.36;
            gravityBoost = falloff * 0.38;
          }
        }

        const twinkle = staticMode
          ? 1
          : 0.68 +
            0.32 * Math.sin(timeSeconds * p.twinkleSpeed * envTwinkleScalar + p.twinklePhase);
        const warpAlphaBoost =
          isWarpParticipant && warpIntensity > 0.01
            ? warpMode === "to-section"
              ? warpIntensity * 0.16 * p.depth
              : warpIntensity * 0.42 * p.depth
            : 0;

        let pulseBoost = 0;
        if (!staticMode && pulseWaves.length > 0) {
          for (let w = 0; w < pulseWaves.length; w++) {
            const wave = pulseWaves[w];
            const waveRadius = (wave.life / wave.maxLife) * wave.maxRadius;
            const pdx = drawX - wave.x;
            const pdy = drawY - wave.y;
            const distSqWave = pdx * pdx + pdy * pdy;
            const outerBound = waveRadius + 56;
            const innerBound = Math.max(0, waveRadius - 56);
            if (distSqWave < outerBound * outerBound && distSqWave > innerBound * innerBound) {
              const distToWave = Math.abs(Math.sqrt(distSqWave) - waveRadius);
              if (distToWave < 56) {
                pulseBoost = Math.max(pulseBoost, (1 - distToWave / 56) * 0.42 * p.depth);
              }
            }
          }
        }

        const alpha = Math.min(
          1,
          Math.max(
            0.08,
            p.baseAlpha * envLuminosity * twinkle + warpAlphaBoost + pulseBoost + gravityBoost,
          ),
        );

        if (p.kind === "dust") {
          ctx.beginPath();
          ctx.arc(drawX, drawY, p.radius * 2.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${(alpha * 0.48).toFixed(2)})`;
          ctx.fill();
          continue;
        }

        // Vertical ascent hyperspace trails during Mission Launch liftoff
        if (!staticMode && launchStreakIntensity > 0.06 && launchStreakPhase === "liftoff" && p.depth > 0.3) {
          const trailH = (22 + 96 * p.depth) * launchStreakIntensity;
          const grad = ctx.createLinearGradient(drawX, drawY, drawX, drawY - trailH);
          const streakCol = p.depth > 0.72 ? "56, 189, 248" : p.depth > 0.52 ? "249, 115, 22" : p.color;
          grad.addColorStop(0, `rgba(${streakCol}, ${Math.min(0.95, alpha * 1.15).toFixed(2)})`);
          grad.addColorStop(1, `rgba(${streakCol}, 0)`);
          ctx.beginPath();
          ctx.moveTo(drawX, drawY);
          ctx.lineTo(drawX, drawY - trailH);
          ctx.strokeStyle = grad;
          ctx.lineWidth = Math.max(1.1, p.radius * (1.2 + launchStreakIntensity * 0.8));
          ctx.stroke();
        }

        // Radial outward hyperspace trails during Supernova Gateway expansion
        if (
          !staticMode &&
          launchStreakIntensity > 0.08 &&
          launchStreakPhase === "supernova-gateway" &&
          p.depth > 0.34
        ) {
          const sx = drawX - viewportCenterX;
          const sy = drawY - viewportCenterY;
          const sDist = Math.max(12, Math.hypot(sx, sy));
          const len = (18 + 86 * p.depth) * launchStreakIntensity;
          const tx = drawX - (sx / sDist) * len;
          const ty = drawY - (sy / sDist) * len;
          const col = p.depth > 0.72 ? "232, 121, 249" : p.depth > 0.5 ? "56, 189, 248" : p.color;
          const grad = ctx.createLinearGradient(drawX, drawY, tx, ty);
          grad.addColorStop(0, `rgba(${col}, ${Math.min(0.95, alpha * 1.15).toFixed(2)})`);
          grad.addColorStop(1, `rgba(${col}, 0)`);
          ctx.beginPath();
          ctx.moveTo(drawX, drawY);
          ctx.lineTo(tx, ty);
          ctx.strokeStyle = grad;
          ctx.lineWidth = Math.max(1.2, p.radius * (1.2 + launchStreakIntensity * 0.9));
          ctx.stroke();
        }

        // Scroll-responsive subtle micro-trail when actively travelling through sections
        if (!staticMode && !isActiveWarp && Math.abs(clampedScrollTrail) > 1.2 && p.depth > 0.55) {
          ctx.beginPath();
          ctx.moveTo(drawX, drawY);
          ctx.lineTo(drawX, drawY + clampedScrollTrail * p.depth);
          ctx.strokeStyle = `rgba(${p.color}, ${(alpha * 0.42).toFixed(2)})`;
          ctx.lineWidth = p.radius * 0.85;
          ctx.stroke();
        }

        // Foreground & mid-depth directional velocity streaks during warp transitions
        if (isActiveWarp && isWarpParticipant) {
          const streakColor = p.depth > 0.62 ? warpAccentRgb : p.color;

          if (
            warpMode === "to-event" ||
            warpMode === "to-home" ||
            warpMode === "to-events" ||
            warpMode === "to-experiences" ||
            warpMode === "to-universe" ||
            warpMode === "to-contact"
          ) {
            const originX = warpMode === "to-event" ? centerX : viewportCenterX;
            const originY = warpMode === "to-event" ? centerY : viewportCenterY;
            const dx = drawX - originX;
            const dy = drawY - originY;
            const distSq = dx * dx + dy * dy;
            if (distSq > 4) {
              const dist = Math.sqrt(distSq);
              const invDist = 1 / dist;
              const dir = warpPhase === "outgoing" && warpMode === "to-home" ? -1 : 1;
              const multiplier = warpMode === "to-event" ? 0.24 : 0.16;
              const streakLen = Math.min(
                maxStreak,
                dist * multiplier * warpIntensity * p.depth + 8 * warpIntensity,
              );
              ctx.beginPath();
              ctx.moveTo(drawX, drawY);
              ctx.lineTo(
                drawX - dx * invDist * streakLen * dir,
                drawY - dy * invDist * streakLen * dir,
              );
              ctx.strokeStyle = `rgba(${streakColor}, ${(alpha * 0.88).toFixed(2)})`;
              ctx.lineWidth = Math.max(1.2, p.radius * 1.25);
              ctx.stroke();
            }
          } else if (warpMode === "between-events") {
            const dx = drawX - viewportCenterX;
            const dy = drawY - viewportCenterY;
            const distSq = dx * dx + dy * dy;
            if (distSq > 4) {
              const dist = Math.sqrt(distSq);
              const invDist = 1 / dist;
              const tx = -dy * invDist * warpDirectionSign;
              const ty = dx * invDist * warpDirectionSign;
              const streakLen = Math.min(
                maxStreak * 0.78,
                dist * 0.15 * warpIntensity * p.depth + 6 * warpIntensity,
              );
              ctx.beginPath();
              ctx.moveTo(drawX, drawY);
              ctx.lineTo(drawX - tx * streakLen, drawY - ty * streakLen);
              ctx.strokeStyle = `rgba(${streakColor}, ${(alpha * 0.82).toFixed(2)})`;
              ctx.lineWidth = Math.max(1.1, p.radius * 1.15);
              ctx.stroke();
            }
          } else if (warpMode === "to-section") {
            const streakLen = 14 * warpIntensity * p.depth;
            ctx.beginPath();
            ctx.moveTo(drawX, drawY);
            ctx.lineTo(drawX, drawY + streakLen);
            ctx.strokeStyle = `rgba(${streakColor}, ${(alpha * 0.55).toFixed(2)})`;
            ctx.lineWidth = p.radius * 0.9;
            ctx.stroke();
          }
        }

        if (p.depth > 0.76 && !isActiveWarp) {
          ctx.beginPath();
          ctx.arc(drawX, drawY, p.radius * 2.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${(alpha * 0.2).toFixed(2)})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(drawX, drawY, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${alpha.toFixed(2)})`;
        ctx.fill();
      }

      // Layer 3 Living Cosmic Events: Shooting Stars, Meteor Showers,
      // Stellar Flares, Cosmic Pulses & Interactive Starbursts
      if (!staticMode) {
        const frameStep = dt / 16.67;

        if (now >= nextMeteorShowerAt && meteorShowerRemaining === 0 && width >= 640) {
          meteorShowerRemaining = 4;
          nextMeteorInShowerAt = now;
          nextMeteorShowerAt = now + 26000 + Math.random() * 18000;
        }

        if (meteorShowerRemaining > 0 && now >= nextMeteorInShowerAt && shootingStars.length < 6) {
          shootingStars.push(createShootingStar(width, height));
          meteorShowerRemaining -= 1;
          nextMeteorInShowerAt = now + 220 + Math.random() * 180;
        } else if (now >= nextShootingStarAt && shootingStars.length < 2) {
          shootingStars.push(createShootingStar(width, height));
          nextShootingStarAt = now + 3800 + Math.random() * 3800;
        }

        if (now >= nextEnergyTrailAt && energyTrails.length < 2) {
          energyTrails.push(createEnergyTrail(width, height));
          nextEnergyTrailAt = now + 2600 + Math.random() * 2800;
        }

        if (now >= nextStellarFlareAt && stellarFlares.length < 2) {
          const anchor = particles[Math.floor(Math.random() * particles.length)];
          stellarFlares.push({
            x: anchor ? anchor.x : width * (0.2 + Math.random() * 0.6),
            y: anchor ? anchor.y : height * (0.15 + Math.random() * 0.65),
            life: 0,
            maxLife: 78,
            maxRadius: 46 + Math.random() * 32,
            color: Math.random() > 0.45 ? "56, 189, 248" : "249, 115, 22",
          });
          nextStellarFlareAt = now + 11000 + Math.random() * 8000;
        }

        if (now >= nextCosmicPulseAt && pulseWaves.length < 2) {
          pulseWaves.push({
            x: width * (0.25 + Math.random() * 0.5),
            y: height * (0.2 + Math.random() * 0.5),
            life: 0,
            maxLife: 88,
            maxRadius: Math.min(width, height) * 0.44,
            color: Math.random() > 0.5 ? "168, 85, 247" : "56, 189, 248",
          });
          nextCosmicPulseAt = now + 15000 + Math.random() * 10000;
        }

        for (let f = stellarFlares.length - 1; f >= 0; f--) {
          const flare = stellarFlares[f];
          flare.life += frameStep;
          const r = flare.life / flare.maxLife;
          if (r >= 1) {
            stellarFlares.splice(f, 1);
            continue;
          }
          const alpha = Math.sin(r * Math.PI) * 0.58;
          const radius = 6 + flare.maxRadius * r;
          const radGrad = ctx.createRadialGradient(flare.x, flare.y, 0, flare.x, flare.y, radius);
          radGrad.addColorStop(0, `rgba(255, 255, 255, ${(alpha * 0.9).toFixed(3)})`);
          radGrad.addColorStop(0.28, `rgba(${flare.color}, ${(alpha * 0.55).toFixed(3)})`);
          radGrad.addColorStop(1, `rgba(${flare.color}, 0)`);
          ctx.beginPath();
          ctx.arc(flare.x, flare.y, radius, 0, Math.PI * 2);
          ctx.fillStyle = radGrad;
          ctx.fill();
        }

        for (let w = pulseWaves.length - 1; w >= 0; w--) {
          const wave = pulseWaves[w];
          wave.life += frameStep;
          const r = wave.life / wave.maxLife;
          if (r >= 1) {
            pulseWaves.splice(w, 1);
            continue;
          }
          const eased = 1 - Math.pow(1 - r, 2.2);
          const alpha = (1 - r) * 0.34;
          const radius = 14 + wave.maxRadius * eased;
          ctx.beginPath();
          ctx.arc(wave.x, wave.y, radius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${wave.color}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }

        for (let b = burstSparks.length - 1; b >= 0; b--) {
          const spark = burstSparks[b];
          spark.x += spark.vx * frameStep;
          spark.y += spark.vy * frameStep;
          spark.vx *= 0.96;
          spark.vy *= 0.96;
          spark.life += frameStep;
          const r = spark.life / spark.maxLife;
          if (r >= 1) {
            burstSparks.splice(b, 1);
            continue;
          }
          const alpha = (1 - r) * 0.85;
          ctx.beginPath();
          ctx.arc(spark.x, spark.y, 1.8 * (1 - r * 0.5), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${spark.color}, ${alpha.toFixed(3)})`;
          ctx.fill();
        }

        for (let t = energyTrails.length - 1; t >= 0; t--) {
          const trail = energyTrails[t];
          const frameStep = dt / 16.67;
          trail.x += trail.vx * frameStep;
          trail.y += trail.vy * frameStep;
          trail.life += frameStep;

          const lifeRatio = trail.life / trail.maxLife;
          if (lifeRatio >= 1) {
            energyTrails.splice(t, 1);
            continue;
          }

          const fade = Math.sin(lifeRatio * Math.PI) * 0.42;
          const mag = Math.hypot(trail.vx, trail.vy) || 1;
          const tailX = trail.x - (trail.vx / mag) * trail.length;
          const tailY = trail.y - (trail.vy / mag) * trail.length;

          const grad = ctx.createLinearGradient(trail.x, trail.y, tailX, tailY);
          grad.addColorStop(0, `rgba(${trail.color}, ${fade.toFixed(3)})`);
          grad.addColorStop(1, `rgba(${trail.color}, 0)`);

          ctx.beginPath();
          ctx.moveTo(trail.x, trail.y);
          ctx.lineTo(tailX, tailY);
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.25;
          ctx.stroke();
        }

        for (let s = shootingStars.length - 1; s >= 0; s--) {
          const star = shootingStars[s];
          const frameStep = dt / 16.67;
          star.x += star.vx * frameStep;
          star.y += star.vy * frameStep;
          star.life += frameStep;

          const lifeRatio = star.life / star.maxLife;
          if (lifeRatio >= 1) {
            shootingStars.splice(s, 1);
            continue;
          }

          const fade = Math.sin(lifeRatio * Math.PI);
          const mag = Math.hypot(star.vx, star.vy) || 1;
          const tailX = star.x - (star.vx / mag) * star.length;
          const tailY = star.y - (star.vy / mag) * star.length;

          const gradient = ctx.createLinearGradient(star.x, star.y, tailX, tailY);
          gradient.addColorStop(0, `rgba(255, 255, 255, ${(0.9 * fade).toFixed(3)})`);
          gradient.addColorStop(0.35, `rgba(${star.color}, ${(0.5 * fade).toFixed(3)})`);
          gradient.addColorStop(1, `rgba(${star.color}, 0)`);

          ctx.beginPath();
          ctx.moveTo(star.x, star.y);
          ctx.lineTo(tailX, tailY);
          ctx.strokeStyle = gradient;
          ctx.lineWidth = 1.75;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(star.x, star.y, 1.9, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 255, 255, ${(0.92 * fade).toFixed(3)})`;
          ctx.fill();
        }

        // Transient constellation filament alignment reveal
        if (constellationShiftLife > 0) {
          constellationShiftLife = Math.max(0, constellationShiftLife - frameStep);
          const ratio = constellationShiftLife / constellationShiftMaxLife;
          const filamentAlpha = Math.sin(ratio * Math.PI) * 0.28;
          if (filamentAlpha > 0.01) {
            ctx.beginPath();
            let prevBrightX = -1;
            let prevBrightY = -1;
            let linksDrawn = 0;
            for (let i = 0; i < particles.length && linksDrawn < 7; i++) {
              const p = particles[i];
              if (p.kind !== "star" || p.depth < 0.78) continue;
              const px = wrapCoordinate(p.x + (pointerStrength !== 0 ? pointerX * p.depth * 28 : 0), width);
              const py = wrapCoordinate(p.y + (pointerStrength !== 0 ? pointerY * p.depth * 20 : 0) - scrollParallaxOffset * p.depth, height);
              if (prevBrightX >= 0) {
                const ldx = px - prevBrightX;
                const ldy = py - prevBrightY;
                if (ldx * ldx + ldy * ldy < 360000) {
                  ctx.moveTo(prevBrightX, prevBrightY);
                  ctx.lineTo(px, py);
                  linksDrawn++;
                }
              }
              prevBrightX = px;
              prevBrightY = py;
            }
            ctx.strokeStyle = `rgba(${constellationShiftRgb}, ${filamentAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        // Faint orbital distortion halo around active gravitational well
        if (hasGravityWell) {
          ctx.beginPath();
          ctx.arc(wellX, wellY, Math.min(gravityRadius * 0.45, 92), 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${gravityAccentRgb}, ${(Math.min(0.18, gravityStrength * 0.12)).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      } else {
        shootingStars = [];
        energyTrails = [];
        stellarFlares = [];
        pulseWaves = [];
        burstSparks = [];
        meteorShowerRemaining = 0;
        constellationShiftLife = 0;
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = (now: number) => {
      drawFrame(now, false);
      rafId = requestAnimationFrame(tick);
    };

    const startOrRender = () => {
      stopLoop();
      if (prefersReducedMotion) {
        warpDuration = 0;
        drawFrame(performance.now(), true);
      } else if (!document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || !allowPointerParallax()) return;
      targetPointerX = event.clientX / Math.max(1, width) - 0.5;
      targetPointerY = event.clientY / Math.max(1, height) - 0.5;
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (prefersReducedMotion || document.hidden) return;
      const cx = event.clientX;
      const cy = event.clientY;

      // Check if visitor intercepted an active shooting star
      for (let s = shootingStars.length - 1; s >= 0; s--) {
        const star = shootingStars[s];
        if (Math.hypot(star.x - cx, star.y - cy) < 82) {
          shootingStars.splice(s, 1);
          pulseWaves.push({
            x: cx,
            y: cy,
            life: 0,
            maxLife: 48,
            maxRadius: 180,
            color: star.color,
          });
          for (let k = 0; k < 14; k++) {
            const ang = (Math.PI * 2 * k) / 14 + Math.random() * 0.25;
            const spd = 2.1 + Math.random() * 2.8;
            burstSparks.push({
              x: cx,
              y: cy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 0,
              maxLife: 36 + Math.random() * 14,
              color: k % 2 === 0 ? "56, 189, 248" : "249, 115, 22",
            });
          }
          window.dispatchEvent(new CustomEvent("akriti:shooting-star-caught"));
          return;
        }
      }
    };

    const handleCosmicPulseEvent = (event: Event) => {
      if (prefersReducedMotion || document.hidden) return;
      const detail = (event as CustomEvent<CosmicPulseEventDetail>).detail;
      if (!detail) return;
      const ox = detail.originX * width;
      const oy = detail.originY * height;
      const rgb = hexToRgbTuple(detail.accentColor);

      if (detail.kind === "meteor-shower") {
        meteorShowerRemaining = 5;
        nextMeteorInShowerAt = performance.now();
      } else if (detail.kind === "flare") {
        stellarFlares.push({
          x: ox,
          y: oy,
          life: 0,
          maxLife: 72,
          maxRadius: 92,
          color: rgb,
        });
      } else if (detail.kind === "constellation-shift") {
        constellationShiftMaxLife = 135;
        constellationShiftLife = constellationShiftMaxLife;
        constellationShiftRgb = rgb;
        pulseWaves.push({
          x: ox,
          y: oy,
          life: 0,
          maxLife: 84,
          maxRadius: Math.min(width, height) * 0.48,
          color: rgb,
        });
      } else if (detail.kind === "supernova-pulse") {
        stellarFlares.push({
          x: ox,
          y: oy,
          life: 0,
          maxLife: 88,
          maxRadius: 128,
          color: rgb,
        });
        pulseWaves.push({
          x: ox,
          y: oy,
          life: 0,
          maxLife: 92,
          maxRadius: Math.min(width, height) * 0.54,
          color: rgb,
        });
        for (let k = 0; k < 16; k++) {
          const ang = (Math.PI * 2 * k) / 16;
          const spd = 2.0 + Math.random() * 2.6;
          burstSparks.push({
            x: ox,
            y: oy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 0,
            maxLife: 42,
            color: k % 2 === 0 ? rgb : "249, 115, 22",
          });
        }
      } else {
        pulseWaves.push({
          x: ox,
          y: oy,
          life: 0,
          maxLife: 72,
          maxRadius: Math.min(width, height) * 0.42,
          color: rgb,
        });
        if (detail.kind === "burst") {
          for (let k = 0; k < 12; k++) {
            const ang = (Math.PI * 2 * k) / 12;
            const spd = 1.8 + Math.random() * 2.4;
            burstSparks.push({
              x: ox,
              y: oy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 0,
              maxLife: 34,
              color: rgb,
            });
          }
        }
      }
    };

    const handleEnvironmentEvent = (event: Event) => {
      const detail = (event as CustomEvent<CosmicEnvironmentEventDetail>).detail;
      if (!detail) return;
      const profile = COSMIC_ENVIRONMENT_PROFILES[detail.state];
      targetEnvLuminosity = profile.luminosity;
      targetEnvDriftScalar = profile.driftScalar;
      targetEnvTwinkleScalar = profile.twinkleScalar;
    };

    const handleGravityWellEvent = (event: Event) => {
      if (prefersReducedMotion || document.hidden) {
        gravityActive = false;
        return;
      }
      const detail = (event as CustomEvent<GravityWellEventDetail>).detail;
      if (!detail || !detail.active) {
        gravityActive = false;
        return;
      }
      gravityActive = true;
      gravityNormX = detail.x;
      gravityNormY = detail.y;
      gravityStrength = Math.max(0.1, Math.min(1.5, detail.strength));
      gravityRadius = Math.max(90, Math.min(360, detail.radius));
      if (detail.accentColor) {
        gravityAccentRgb = hexToRgbTuple(detail.accentColor);
      }
    };

    const handleWarpEvent = (event: Event) => {
      if (prefersReducedMotion) return;
      const detail = (event as CustomEvent<CosmicWarpEventDetail>).detail;
      if (!detail) return;
      warpStart = performance.now();
      warpDuration = detail.durationMs;
      warpMode = detail.mode;
      warpPhase = detail.phase;
      warpOriginX = detail.originX ?? 0.5;
      warpOriginY = detail.originY ?? 0.5;
      warpDirectionSign = detail.directionSign ?? 1;
      warpAccentRgb = hexToRgbTuple(detail.accentColor);
    };

    const handleIntroComplete = () => {
      if (prefersReducedMotion) return;
      warpStart = performance.now();
      warpDuration = 950;
      warpMode = "to-home";
      warpPhase = "entering";
      warpOriginX = 0.5;
      warpOriginY = 0.45;
      warpDirectionSign = 1;
      warpAccentRgb = "56, 189, 248";
    };

    const handleLaunchStreakEvent = (event: Event) => {
      const detail = (event as CustomEvent<LaunchStreakEventDetail>).detail;
      if (!detail || prefersReducedMotion) {
        launchStreakActive = false;
        targetLaunchStreakIntensity = 0;
        launchStreakPhase = "idle";
        return;
      }
      launchStreakActive = detail.active;
      launchStreakPhase = detail.phase;
      targetLaunchStreakIntensity = detail.active ? Math.max(0, Math.min(1, detail.intensity)) : 0;
      if (typeof detail.originX === "number") launchOriginX = detail.originX;
      if (typeof detail.originY === "number") launchOriginY = detail.originY;

      if (detail.phase === "protostar-jets" && detail.active && burstSparks.length < 72) {
        const px = (detail.originX ?? 0.62) * width;
        const py = (detail.originY ?? 0.5) * height;
        stellarFlares.push({
          x: px,
          y: py,
          life: 0,
          maxLife: 68,
          maxRadius: 130,
          color: "251, 146, 60",
        });
      } else if (detail.phase === "fusion-radiance" && detail.active && burstSparks.length < 72) {
        const sx = (detail.originX ?? 0.5) * width;
        const sy = (detail.originY ?? 0.48) * height;
        pulseWaves.push(
          {
            x: sx,
            y: sy,
            life: 0,
            maxLife: 88,
            maxRadius: Math.max(width, height) * 0.72,
            color: "254, 243, 199",
          },
          {
            x: sx,
            y: sy,
            life: 0,
            maxLife: 76,
            maxRadius: Math.max(width, height) * 0.54,
            color: "168, 85, 247",
          },
        );
        stellarFlares.push({
          x: sx,
          y: sy,
          life: 0,
          maxLife: 82,
          maxRadius: 185,
          color: "255, 247, 237",
        });
      } else if (detail.phase === "ignition-blast" && detail.active && burstSparks.length < 72) {
        const bx = (detail.originX ?? 0.64) * width;
        const by = (detail.originY ?? 0.72) * height;
        pulseWaves.push({
          x: bx,
          y: by,
          life: 0,
          maxLife: 62,
          maxRadius: Math.min(width, height) * 0.62,
          color: "249, 115, 22",
        });
        stellarFlares.push({
          x: bx,
          y: by,
          life: 0,
          maxLife: 56,
          maxRadius: 150,
          color: "255, 237, 213",
        });
        for (let k = 0; k < 28; k++) {
          const ang = (Math.PI * 2 * k) / 28 + (Math.random() - 0.5) * 0.18;
          const spd = 2.6 + Math.random() * 4.4;
          burstSparks.push({
            x: bx,
            y: by,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 0.8,
            life: 0,
            maxLife: 38 + Math.random() * 18,
            color:
              k % 3 === 0
                ? "255, 251, 235"
                : k % 3 === 1
                  ? "249, 115, 22"
                  : "56, 189, 248",
          });
        }
      } else if (detail.phase === "supernova-gateway" && detail.active && burstSparks.length < 72) {
        const sx = width * 0.5;
        const sy = height * 0.48;
        pulseWaves.push(
          {
            x: sx,
            y: sy,
            life: 0,
            maxLife: 76,
            maxRadius: Math.max(width, height) * 0.68,
            color: "168, 85, 247",
          },
          {
            x: sx,
            y: sy,
            life: 0,
            maxLife: 64,
            maxRadius: Math.max(width, height) * 0.52,
            color: "56, 189, 248",
          },
        );
        for (let k = 0; k < 24; k++) {
          const ang = (Math.PI * 2 * k) / 24;
          const spd = 3.2 + Math.random() * 3.8;
          burstSparks.push({
            x: sx,
            y: sy,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 0,
            maxLife: 44 + Math.random() * 14,
            color:
              k % 3 === 0
                ? "232, 121, 249"
                : k % 3 === 1
                  ? "56, 189, 248"
                  : "255, 247, 237",
          });
        }
      }
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
      if (prefersReducedMotion) {
        drawFrame(performance.now(), true);
      }
    };

    const handleResize = () => {
      resizeCanvas();
      if (prefersReducedMotion) {
        drawFrame(performance.now(), true);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startOrRender();
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      startOrRender();
    };

    resizeCanvas();
    startOrRender();

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener(COSMIC_PULSE_EVENT, handleCosmicPulseEvent);
    window.addEventListener(COSMIC_ENV_EVENT, handleEnvironmentEvent);
    window.addEventListener(GRAVITY_WELL_EVENT, handleGravityWellEvent);
    window.addEventListener(COSMIC_WARP_EVENT, handleWarpEvent);
    window.addEventListener(INTRO_COMPLETE_EVENT, handleIntroComplete);
    window.addEventListener(LAUNCH_STREAK_EVENT, handleLaunchStreakEvent);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      stopLoop();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener(COSMIC_PULSE_EVENT, handleCosmicPulseEvent);
      window.removeEventListener(COSMIC_ENV_EVENT, handleEnvironmentEvent);
      window.removeEventListener(GRAVITY_WELL_EVENT, handleGravityWellEvent);
      window.removeEventListener(COSMIC_WARP_EVENT, handleWarpEvent);
      window.removeEventListener(INTRO_COMPLETE_EVENT, handleIntroComplete);
      window.removeEventListener(LAUNCH_STREAK_EVENT, handleLaunchStreakEvent);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery.removeEventListener("change", handleMotionChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 h-full w-full transition-opacity duration-500 ${
        isEditorialHome ? "opacity-90" : "opacity-100"
      }`}
    />
  );
}

function targetYClamp(v: number): number {
  return Math.max(-0.5, Math.min(0.5, v));
}
