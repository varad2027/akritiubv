"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { FastForward } from "lucide-react";
import {
  COSMIC_EASE,
  INTRO_COMPLETE_EVENT,
  INTRO_STORAGE_KEY,
  REPLAY_INTRO_EVENT,
  SUPERNOVA_TIMING,
} from "@/lib/motion";
import { SITE_INFO } from "@/lib/navigation";
import { lockDocumentScroll } from "@/lib/scrollLock";

interface BgStar {
  x: number;
  y: number;
  r: number;
  alpha: number;
  phase: number;
  speed: number;
}

interface AccretionParticle {
  angle: number;
  radiusFrac: number;
  speed: number;
  size: number;
  color: string;
}

interface BlastParticle {
  angle: number;
  v0: number;
  damping: number;
  size: number;
  alpha: number;
  color: string;
  twirl: number;
  trailScale: number;
}

const SUPERNOVA_PALETTE = [
  "255, 247, 237", // white-hot stellar core
  "56, 189, 248",  // electric cyan
  "168, 85, 247",  // cosmic violet
  "124, 58, 237",  // deep indigo-purple
  "232, 121, 249", // nebula magenta
  "249, 115, 22",  // solar orange flare
] as const;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const u = clamp01(t);
  return 1 - Math.pow(1 - u, 3);
}

function easeInQuart(t: number): number {
  const u = clamp01(t);
  return u * u * u * u;
}

function createStarfield(w: number, h: number, count: number): BgStar[] {
  return Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 0.6 + Math.random() * 1.15,
    alpha: 0.24 + Math.random() * 0.56,
    phase: Math.random() * Math.PI * 2,
    speed: 0.8 + Math.random() * 1.8,
  }));
}

function createAccretion(count: number): AccretionParticle[] {
  return Array.from({ length: count }, () => ({
    angle: Math.random() * Math.PI * 2,
    radiusFrac: 0.14 + Math.random() * 0.56,
    speed: 0.35 + Math.random() * 0.8,
    size: 1.0 + Math.random() * 1.5,
    color:
      SUPERNOVA_PALETTE[
        Math.floor(Math.random() * (SUPERNOVA_PALETTE.length - 1)) + 1
      ],
  }));
}

function createBlastParticles(count: number, maxDim: number): BlastParticle[] {
  return Array.from({ length: count }, (_, i) => {
    const hotCoreBias = i % 6 === 0;
    const fastWave = Math.random();
    return {
      angle: Math.random() * Math.PI * 2,
      v0: (0.28 + Math.pow(fastWave, 1.3) * 1.15) * maxDim,
      damping: 1.65 + Math.random() * 1.45,
      size: hotCoreBias ? 1.9 + Math.random() * 1.5 : 0.85 + Math.random() * 1.65,
      alpha: hotCoreBias ? 0.96 : 0.52 + Math.random() * 0.44,
      color: hotCoreBias
        ? SUPERNOVA_PALETTE[0]
        : SUPERNOVA_PALETTE[1 + (i % (SUPERNOVA_PALETTE.length - 1))],
      twirl: (Math.random() - 0.5) * 0.36,
      trailScale: hotCoreBias ? 0.075 : 0.052,
    };
  });
}

/**
 * Wall-clock synchronized Supernova Canvas 2D engine driving Phases 1–4.
 * Analytical blast integration keeps expansion synced to exact timeline seconds
 * even if software rendering drops a frame, while pausing cleanly when hidden.
 */
function SupernovaStageCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const isMobile = width < 768;

    let maxDim = Math.max(width, height);
    let stars = createStarfield(width, height, isMobile ? 52 : 140);
    const accretion = createAccretion(isMobile ? 48 : 110);
    const blast = createBlastParticles(isMobile ? 320 : 900, maxDim);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      maxDim = Math.max(width, height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = createStarfield(width, height, width < 768 ? 52 : 140);
    };

    resize();

    let rafId: number | null = null;
    const startTime = performance.now();
    let totalPausedMs = 0;
    let hiddenAt: number | null = null;

    const rayAngles = Array.from({ length: isMobile ? 18 : 30 }, (_, idx) => {
      const base = (idx / (isMobile ? 18 : 30)) * Math.PI * 2;
      return base + Math.sin(idx * 3.17) * 0.14;
    });

    const renderFrame = (now: number) => {
      const elapsedMs = now - startTime - totalPausedMs;
      const t = Math.max(0, elapsedMs / 1000);
      const cx = width * 0.5;
      const cy = height * 0.5;

      ctx.clearRect(0, 0, width, height);

      const voidFade = clamp01(t / 1.0);
      const ignitionP = clamp01((t - 1.2) / 1.3); // 1.2s -> 2.5s
      const blastP = clamp01((t - 2.5) / 1.0); // 2.5s -> 3.5s
      const postBlastT = Math.max(0, t - 2.5);
      const nebulaSettle = clamp01((t - 3.5) / 1.5); // 3.5s -> 5.0s
      const handoffFade = clamp01((t - 5.9) / 0.95); // 5.9s -> 6.85s

      // 1. Background sparse starfield
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const twinkle = 0.65 + 0.35 * Math.sin(t * s.speed + s.phase);
        const starAlpha = s.alpha * voidFade * twinkle * (1 - handoffFade * 0.55);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 232, 240, ${starAlpha.toFixed(3)})`;
        ctx.fill();
      }

      // 2. Phase 1 & 2 (0–2.55s): Central singularity + gravitational accretion
      if (t < 2.6) {
        const inwardBoost = 1 + easeInQuart(ignitionP) * 5.0;
        for (let i = 0; i < accretion.length; i++) {
          const p = accretion[i];
          const pull = p.radiusFrac * (1 - clamp01(ignitionP * 0.88));
          const orbitAngle = p.angle + t * p.speed * inwardBoost;
          const rx = cx + Math.cos(orbitAngle) * pull * (maxDim * 0.45);
          const ry = cy + Math.sin(orbitAngle) * pull * (maxDim * 0.45);
          const a = (0.2 + ignitionP * 0.7) * clamp01(t * 1.4);

          ctx.beginPath();
          ctx.arc(rx, ry, p.size * (1 + ignitionP * 0.4), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${p.color}, ${a.toFixed(3)})`;
          ctx.fill();
        }

        // Brief gravitational core compression at 2.38–2.5s before detonation
        const pinch = t > 2.38 ? 1 - clamp01((t - 2.38) / 0.14) * 0.42 : 1;
        const coreR = (3.5 + ignitionP * 20) * pinch;
        const haloR = (48 + ignitionP * 190) * pinch;

        const haloGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloR);
        haloGrad.addColorStop(
          0,
          `rgba(255, 250, 244, ${(0.9 * clamp01(t * 1.3)).toFixed(3)})`,
        );
        haloGrad.addColorStop(
          0.22,
          `rgba(56, 189, 248, ${(0.32 + ignitionP * 0.48).toFixed(3)})`,
        );
        haloGrad.addColorStop(
          0.55,
          `rgba(168, 85, 247, ${(0.14 + ignitionP * 0.36).toFixed(3)})`,
        );
        haloGrad.addColorStop(1, "rgba(5, 7, 14, 0)");

        ctx.beginPath();
        ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
        ctx.fillStyle = haloGrad;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 252, 245, ${clamp01(t * 2).toFixed(3)})`;
        ctx.fill();
      }

      // 3. Phase 3–5 (2.5s–6.85s): Supernova Detonation, Rays, Shockwaves & Nebula
      if (t >= 2.5) {
        const nebulaRadius = Math.max(
          maxDim * 0.22,
          easeOutCubic(clamp01(postBlastT / 2.2)) * maxDim * 0.92,
        );
        const nebulaOpacity =
          (0.76 - nebulaSettle * 0.24) * (1 - handoffFade * 0.78);

        const nebGrad = ctx.createRadialGradient(
          cx,
          cy,
          nebulaRadius * 0.04,
          cx,
          cy,
          nebulaRadius,
        );
        nebGrad.addColorStop(
          0,
          `rgba(255, 247, 237, ${(nebulaOpacity * 0.48).toFixed(3)})`,
        );
        nebGrad.addColorStop(
          0.18,
          `rgba(56, 189, 248, ${(nebulaOpacity * 0.48).toFixed(3)})`,
        );
        nebGrad.addColorStop(
          0.42,
          `rgba(168, 85, 247, ${(nebulaOpacity * 0.38).toFixed(3)})`,
        );
        nebGrad.addColorStop(
          0.68,
          `rgba(232, 121, 249, ${(nebulaOpacity * 0.18).toFixed(3)})`,
        );
        nebGrad.addColorStop(1, "rgba(5, 7, 14, 0)");

        ctx.beginPath();
        ctx.arc(cx, cy, nebulaRadius, 0, Math.PI * 2);
        ctx.fillStyle = nebGrad;
        ctx.fill();

        const neb2 = ctx.createRadialGradient(
          cx + maxDim * 0.12,
          cy - maxDim * 0.08,
          10,
          cx + maxDim * 0.12,
          cy - maxDim * 0.08,
          nebulaRadius * 0.8,
        );
        neb2.addColorStop(
          0,
          `rgba(124, 58, 237, ${(nebulaOpacity * 0.34).toFixed(3)})`,
        );
        neb2.addColorStop(
          0.5,
          `rgba(56, 189, 248, ${(nebulaOpacity * 0.15).toFixed(3)})`,
        );
        neb2.addColorStop(1, "rgba(5, 7, 14, 0)");
        ctx.beginPath();
        ctx.arc(
          cx + maxDim * 0.12,
          cy - maxDim * 0.08,
          nebulaRadius * 0.8,
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = neb2;
        ctx.fill();

        // Volumetric light rays peaking across 2.5s - 3.9s
        const rayStrength =
          clamp01(blastP * 3.2) * (1 - clamp01((postBlastT - 0.65) / 1.85));
        if (rayStrength > 0.01) {
          for (let r = 0; r < rayAngles.length; r++) {
            const ang =
              rayAngles[r] + postBlastT * (r % 2 === 0 ? 0.045 : -0.035);
            const rayLen =
              (0.42 + (r % 3) * 0.24) * maxDim * (0.42 + blastP * 0.58);
            const rx2 = cx + Math.cos(ang) * rayLen;
            const ry2 = cy + Math.sin(ang) * rayLen;
            const rayGrad = ctx.createLinearGradient(cx, cy, rx2, ry2);
            rayGrad.addColorStop(
              0,
              `rgba(255, 250, 244, ${(rayStrength * 0.42).toFixed(3)})`,
            );
            rayGrad.addColorStop(
              0.35,
              `rgba(56, 189, 248, ${(rayStrength * 0.24).toFixed(3)})`,
            );
            rayGrad.addColorStop(1, "rgba(168, 85, 247, 0)");

            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(rx2, ry2);
            ctx.strokeStyle = rayGrad;
            ctx.lineWidth = r % 3 === 0 ? 2.4 : 1.2;
            ctx.stroke();
          }
        }

        // Dual concentric shockwaves
        if (postBlastT < 1.65) {
          const ringP = easeOutCubic(postBlastT / 1.5);
          const ringR = ringP * (maxDim * 0.84);
          const ringA = (1 - ringP) * 0.78;
          ctx.beginPath();
          ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(224, 242, 254, ${ringA.toFixed(3)})`;
          ctx.lineWidth = Math.max(0.8, (1 - ringP) * 4.5);
          ctx.stroke();

          if (postBlastT > 0.12) {
            const ring2P = easeOutCubic((postBlastT - 0.12) / 1.45);
            ctx.beginPath();
            ctx.arc(cx, cy, ring2P * (maxDim * 0.72), 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(232, 121, 249, ${((1 - ring2P) * 0.5).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.6, (1 - ring2P) * 2.8);
            ctx.stroke();
          }
        }

        // Exact analytical blast displacement: dist = 8 + v0 * (1 - exp(-k*t)) / k
        for (let i = 0; i < blast.length; i++) {
          const p = blast[i];
          const expFactor = Math.exp(-p.damping * postBlastT);
          const dist = 8 + (p.v0 * (1 - expFactor)) / p.damping;
          const speed = p.v0 * expFactor;
          const ang = p.angle + (p.twirl * postBlastT) / (1 + dist * 0.008);

          const px = cx + Math.cos(ang) * dist;
          const py = cy + Math.sin(ang) * dist;
          const a = p.alpha * (1 - handoffFade * 0.8);

          if (speed > 45) {
            const trail = Math.min(40, speed * p.trailScale);
            const tx = px - Math.cos(ang) * trail;
            const ty = py - Math.sin(ang) * trail;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(tx, ty);
            ctx.strokeStyle = `rgba(${p.color}, ${(a * 0.84).toFixed(3)})`;
            ctx.lineWidth = p.size;
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.arc(px, py, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${p.color}, ${a.toFixed(3)})`;
            ctx.fill();
          }
        }

        // Controlled central flash bloom (never blinding opaque white)
        const flashAlpha =
          clamp01(postBlastT / 0.1) * (1 - clamp01((postBlastT - 0.1) / 0.8));
        if (flashAlpha > 0.01) {
          const flashR = maxDim * 0.48;
          const flashGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, flashR);
          flashGrad.addColorStop(
            0,
            `rgba(255, 252, 245, ${(flashAlpha * 0.82).toFixed(3)})`,
          );
          flashGrad.addColorStop(
            0.25,
            `rgba(56, 189, 248, ${(flashAlpha * 0.46).toFixed(3)})`,
          );
          flashGrad.addColorStop(
            0.6,
            `rgba(168, 85, 247, ${(flashAlpha * 0.2).toFixed(3)})`,
          );
          flashGrad.addColorStop(1, "rgba(5, 7, 14, 0)");
          ctx.beginPath();
          ctx.arc(cx, cy, flashR, 0, Math.PI * 2);
          ctx.fillStyle = flashGrad;
          ctx.fill();
        }
      }

      if (elapsedMs < SUPERNOVA_TIMING.totalDurationMs + 300) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const handleVisibility = () => {
      if (document.hidden) {
        hiddenAt = performance.now();
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        if (hiddenAt !== null) {
          totalPausedMs += performance.now() - hiddenAt;
          hiddenAt = null;
        }
        if (rafId === null) {
          rafId = window.requestAnimationFrame(renderFrame);
        }
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

/**
 * 5-phase Supernova Ignition cinematic introduction sequence:
 * Phase 1 (0–1.2s): The Void ->
 * Phase 2 (1.2–2.5s): Ignition & orbital rings ->
 * Phase 3 (2.5–3.5s): Supernova Blast & volumetric rays ->
 * Phase 4 (3.5–5.0s): Nebula Genesis expansion ->
 * Phase 5 (5.0–6.85s): AKRITI 4.0 / NEBULA GENESIS title & seamless Hero handoff.
 */
export function CinematicIntro() {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [introRunKey, setIntroRunKey] = useState(0);
  const [reducedModeRun, setReducedModeRun] = useState(false);
  const [titleRevealed, setTitleRevealed] = useState(false);
  const [handoffClosing, setHandoffClosing] = useState(false);

  const dismissIntro = useCallback((notifySettle = false) => {
    setVisible(false);
    setTitleRevealed(false);
    setHandoffClosing(false);
    document.documentElement.removeAttribute("data-intro");
    try {
      window.sessionStorage.setItem(INTRO_STORAGE_KEY, "1");
    } catch {
      // Ignore storage access errors in restricted contexts
    }
    if (notifySettle) {
      window.dispatchEvent(new Event(INTRO_COMPLETE_EVENT));
    }
  }, []);

  // First-visit check strictly on `/`, bypassing auto-intro when entering on a deep section hash
  useEffect(() => {
    if (pathname !== "/") {
      document.documentElement.removeAttribute("data-intro");
      return;
    }

    const hash = window.location.hash;
    const hasDeepSectionHash = hash.length > 1 && hash !== "#hero";
    if (hasDeepSectionHash) {
      document.documentElement.removeAttribute("data-intro");
      return;
    }

    const reduced =
      shouldReduceMotion ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem(INTRO_STORAGE_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    if (reduced) {
      document.documentElement.removeAttribute("data-intro");
      if (!alreadySeen) {
        const frame = window.requestAnimationFrame(() => {
          setReducedModeRun(true);
          setTitleRevealed(true);
          setHandoffClosing(false);
          setIntroRunKey((k) => k + 1);
          setVisible(true);
        });
        return () => window.cancelAnimationFrame(frame);
      }
      return;
    }

    if (!alreadySeen) {
      const openFrame = window.requestAnimationFrame(() => {
        setReducedModeRun(false);
        setTitleRevealed(false);
        setHandoffClosing(false);
        setIntroRunKey((k) => k + 1);
        setVisible(true);
      });
      return () => window.cancelAnimationFrame(openFrame);
    }

    document.documentElement.removeAttribute("data-intro");
  }, [pathname, shouldReduceMotion]);

  // Listen for Replay Intro trigger
  useEffect(() => {
    const handleReplay = () => {
      const reduced =
        shouldReduceMotion ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setReducedModeRun(Boolean(reduced));
      setTitleRevealed(Boolean(reduced));
      setHandoffClosing(false);
      setIntroRunKey((k) => k + 1);
      setVisible(true);
    };

    window.addEventListener(REPLAY_INTRO_EVENT, handleReplay);
    return () => window.removeEventListener(REPLAY_INTRO_EVENT, handleReplay);
  }, [shouldReduceMotion]);

  // Timeline milestone orchestration synced with visibilitychange & scroll lock
  useEffect(() => {
    if (!visible) return;

    const unlockScroll = lockDocumentScroll();
    const targetDuration: number = reducedModeRun
      ? SUPERNOVA_TIMING.reducedDurationMs
      : SUPERNOVA_TIMING.totalDurationMs;

    let remainingTitleMs = reducedModeRun ? 0 : 4400;
    let remainingHandoffMs: number = SUPERNOVA_TIMING.fadeOutStartMs;
    let remainingTotalMs: number = targetDuration;
    let lastTick = performance.now();

    let titleTimer: number | null = null;
    let handoffTimer: number | null = null;
    let closeTimer: number | null = null;

    const clearAll = () => {
      if (titleTimer !== null) window.clearTimeout(titleTimer);
      if (handoffTimer !== null) window.clearTimeout(handoffTimer);
      if (closeTimer !== null) window.clearTimeout(closeTimer);
      titleTimer = null;
      handoffTimer = null;
      closeTimer = null;
    };

    const armTimers = () => {
      clearAll();
      if (document.hidden) return;
      lastTick = performance.now();

      if (!reducedModeRun && remainingTitleMs > 0) {
        titleTimer = window.setTimeout(() => {
          remainingTitleMs = 0;
          setTitleRevealed(true);
        }, remainingTitleMs);
      }

      if (!reducedModeRun && remainingHandoffMs > 0) {
        handoffTimer = window.setTimeout(() => {
          remainingHandoffMs = 0;
          setHandoffClosing(true);
          window.dispatchEvent(new Event(INTRO_COMPLETE_EVENT));
        }, remainingHandoffMs);
      }

      closeTimer = window.setTimeout(() => {
        dismissIntro(false);
      }, Math.max(0, remainingTotalMs));
    };

    const handleVisibility = () => {
      if (document.hidden) {
        const elapsed = performance.now() - lastTick;
        remainingTitleMs = Math.max(0, remainingTitleMs - elapsed);
        remainingHandoffMs = Math.max(0, remainingHandoffMs - elapsed);
        remainingTotalMs = Math.max(0, remainingTotalMs - elapsed);
        clearAll();
      } else {
        armTimers();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        dismissIntro(false);
      }
    };

    armTimers();
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      clearAll();
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("keydown", handleKeyDown);
      unlockScroll();
    };
  }, [visible, reducedModeRun, introRunKey, dismissIntro]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={`supernova-stage-${introRunKey}`}
          role="dialog"
          aria-modal="true"
          aria-label="AKRITI 4.0 cinematic introduction"
          initial={{ opacity: reducedModeRun ? 0 : 1 }}
          animate={{ opacity: handoffClosing ? 0 : 1 }}
          transition={{
            duration: reducedModeRun ? 0.16 : handoffClosing ? 0.78 : 0.2,
            ease: COSMIC_EASE,
          }}
          exit={{ opacity: 0, transition: { duration: 0.3, ease: COSMIC_EASE } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-6 text-center"
        >
          {/* Deep-space void curtain softly opening into the live Hero nebula during Phase 4–5 */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 1 }}
            animate={
              reducedModeRun
                ? { opacity: 0.92 }
                : titleRevealed
                  ? { opacity: 0.42 }
                  : { opacity: 1 }
            }
            transition={{
              duration: reducedModeRun ? 0.2 : 1.4,
              ease: COSMIC_EASE,
            }}
            className="pointer-events-none absolute inset-0 bg-[#03040A]"
          />

          {/* Camera-like subtle scale impulse Stage (disabled in reduced-motion) */}
          <motion.div
            aria-hidden="true"
            initial={reducedModeRun ? false : { scale: 1 }}
            animate={
              reducedModeRun
                ? { scale: 1 }
                : { scale: [1, 0.985, 1.045, 1.01, 1] }
            }
            transition={
              reducedModeRun
                ? { duration: 0.1 }
                : {
                    duration: SUPERNOVA_TIMING.totalDurationMs / 1000,
                    times: [0, 0.34, 0.44, 0.72, 1],
                    ease: COSMIC_EASE,
                  }
            }
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            {!reducedModeRun && <SupernovaStageCanvas active={visible} />}

            {/* Rotating Orbital Energy Rings during Phase 2 Ignition & Phase 3 Blast */}
            {!reducedModeRun && (
              <svg
                viewBox="0 0 320 320"
                className="relative h-64 w-64 sm:h-80 sm:w-80"
              >
                <motion.circle
                  cx="160"
                  cy="160"
                  r="118"
                  fill="none"
                  stroke="rgba(56, 189, 248, 0.55)"
                  strokeWidth="1.25"
                  strokeDasharray="16 8 4 8"
                  initial={{ opacity: 0, scale: 0.4, rotate: 0 }}
                  animate={{
                    opacity: [0, 0.28, 0.92, 0.45, 0],
                    scale: [0.4, 0.75, 0.95, 1.9, 2.25],
                    rotate: [0, 60, 210, 290, 340],
                  }}
                  transition={{
                    duration: 3.6,
                    times: [0, 0.3, 0.66, 0.85, 1],
                    ease: COSMIC_EASE,
                  }}
                  style={{ transformOrigin: "160px 160px" }}
                />
                <motion.circle
                  cx="160"
                  cy="160"
                  r="82"
                  fill="none"
                  stroke="rgba(168, 85, 247, 0.68)"
                  strokeWidth="1.4"
                  strokeDasharray="8 6"
                  initial={{ opacity: 0, scale: 0.3, rotate: 0 }}
                  animate={{
                    opacity: [0, 0.48, 0.96, 0.35, 0],
                    scale: [0.3, 0.7, 0.88, 2.1, 2.45],
                    rotate: [0, -70, -240, -320, -360],
                  }}
                  transition={{
                    duration: 3.6,
                    times: [0, 0.3, 0.66, 0.85, 1],
                    ease: COSMIC_EASE,
                  }}
                  style={{ transformOrigin: "160px 160px" }}
                />
                <motion.circle
                  cx="160"
                  cy="160"
                  r="48"
                  fill="none"
                  stroke="rgba(232, 121, 249, 0.7)"
                  strokeWidth="1.15"
                  initial={{ opacity: 0, scale: 0.2 }}
                  animate={{
                    opacity: [0, 0.72, 1, 0],
                    scale: [0.2, 0.82, 0.65, 2.65],
                  }}
                  transition={{
                    duration: 3.3,
                    times: [0, 0.45, 0.74, 1],
                    ease: COSMIC_EASE,
                  }}
                  style={{ transformOrigin: "160px 160px" }}
                />
              </svg>
            )}
          </motion.div>

          {/* Phase 4–5 Cinematic Film-Title Brand Reveal (explicitly gated by titleRevealed >= 4.4s) */}
          <motion.div
            initial={
              reducedModeRun
                ? { opacity: 1, scale: 1, y: 0 }
                : { opacity: 0, scale: 0.93, y: 12 }
            }
            animate={
              reducedModeRun
                ? { opacity: 1, scale: 1, y: 0 }
                : titleRevealed
                  ? {
                      opacity: handoffClosing ? 0 : 1,
                      scale: handoffClosing ? 1.03 : 1,
                      y: handoffClosing ? -6 : 0,
                    }
                  : { opacity: 0, scale: 0.93, y: 12 }
            }
            transition={{
              duration: reducedModeRun ? 0.12 : 0.75,
              ease: COSMIC_EASE,
            }}
            className="relative z-10 flex max-w-3xl flex-col items-center space-y-3"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-[var(--accent-blue)] drop-shadow-[0_0_12px_rgba(56,189,248,0.45)] sm:text-xs">
              {SITE_INFO.institution} {"//"} {SITE_INFO.creativeDirection}
            </p>
            <h2 className="font-display text-5xl font-bold tracking-[0.06em] text-white drop-shadow-[0_0_28px_rgba(168,85,247,0.45)] sm:text-7xl lg:text-[5.25rem]">
              {SITE_INFO.name}
            </h2>
            <p className="text-gradient-nebula font-display text-xl font-semibold uppercase tracking-[0.26em] sm:text-3xl">
              {SITE_INFO.theme}
            </p>
          </motion.div>

          {/* High-Contrast Accessible Skip Intro Button (>= 44px touch target) */}
          <button
            type="button"
            onClick={() => dismissIntro(false)}
            aria-label="Skip cinematic introduction"
            className="focus-ring-nebula absolute right-4 top-4 z-20 inline-flex min-h-11 min-w-11 items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[#0A0F1F]/88 px-4 py-2 font-mono text-xs uppercase tracking-wider text-[var(--text-primary)] backdrop-blur-md transition-colors hover:border-[var(--accent-blue)]/65 hover:text-white sm:right-8 sm:top-6"
          >
            <span>Skip Intro</span>
            <FastForward className="h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
