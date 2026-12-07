"use client";

import { useEffect, useRef } from "react";

type CursorState =
  | "hidden"
  | "default"
  | "interactive"
  | "button"
  | "link"
  | "text";

interface TrailPoint {
  x: number;
  y: number;
  age: number;
  maxAge: number;
}

interface ClickSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  color: string;
}

const INPUT_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [contenteditable=""], .allow-native-cursor';

/**
 * Futuristic Precision Laser Cursor (`requestAnimationFrame` + Lerp + Capped Filament Trail).
 * - Runs completely outside React render cycles (`useRef` DOM styles & Canvas 2D).
 * - Strictly enabled only on devices matching `(hover: hover) and (pointer: fine)`
 *   and disabled under `prefers-reduced-motion: reduce` or touch interaction.
 * - Preserves native browser I-beam & pointer behavior on form inputs and text selection.
 */
export function CosmicLaserCursor() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coreRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const pulseRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const coreEl = coreRef.current;
    const ringEl = ringRef.current;
    const pulseEl = pulseRef.current;
    if (!canvas || !coreEl || !ringEl || !pulseEl) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fineHoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let isEnabled = fineHoverQuery.matches && !reducedMotionQuery.matches;
    let isPointerInside = false;
    let cursorState: CursorState = "hidden";
    let isPressed = false;
    let isSelectingText = false;

    let targetX = -100;
    let targetY = -100;
    let coreX = -100;
    let coreY = -100;
    let ringX = -100;
    let ringY = -100;
    let lastTrailX = -100;
    let lastTrailY = -100;

    let clickPulseProgress = 1; // 1 = finished
    let clickPulseX = -100;
    let clickPulseY = -100;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const trail: TrailPoint[] = [];
    const sparks: ClickSpark[] = [];
    let rafId: number | null = null;
    let lastFrameTime = performance.now();

    const syncHtmlAttr = (active: boolean) => {
      if (active) {
        document.documentElement.setAttribute("data-laser-cursor", "active");
      } else {
        document.documentElement.removeAttribute("data-laser-cursor");
      }
    };

    const hideAll = () => {
      cursorState = "hidden";
      coreEl.style.opacity = "0";
      ringEl.style.opacity = "0";
      pulseEl.style.opacity = "0";
      syncHtmlAttr(false);
    };

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const resolveHoverState = (target: EventTarget | null): CursorState => {
      if (!(target instanceof Element)) return "default";
      if (target.closest(INPUT_SELECTOR)) return "hidden";
      if (target.closest("button, [role='button'], [type='button'], [type='submit']")) {
        return "button";
      }
      if (target.closest("a[href]")) {
        return "link";
      }
      if (
        target.closest(
          "[role='tab'], [role='option'], [data-plate-focus], summary, label[for]",
        )
      ) {
        return "interactive";
      }
      if (
        isSelectingText ||
        target.closest("p, h1, h2, h3, h4, li, dt, dd, blockquote, code")
      ) {
        return "text";
      }
      return "default";
    };

    const applyVisualState = (nextState: CursorState) => {
      if (cursorState !== nextState) {
        cursorState = nextState;
        ringEl.setAttribute("data-state", nextState);
        coreEl.setAttribute("data-state", nextState);
      }
      syncHtmlAttr(isEnabled && isPointerInside && nextState !== "hidden");
    };

    const scheduleTick = () => {
      if (rafId === null && isEnabled && !document.hidden) {
        lastFrameTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(40, Math.max(4, now - lastFrameTime));
      lastFrameTime = now;
      const step = dt / 16.67;

      if (!isEnabled || document.hidden) {
        ctx.clearRect(0, 0, width, height);
        trail.length = 0;
        sparks.length = 0;
        hideAll();
        rafId = null;
        return;
      }

      coreX += (targetX - coreX) * Math.min(1, 0.58 * step);
      coreY += (targetY - coreY) * Math.min(1, 0.58 * step);
      ringX += (targetX - ringX) * Math.min(1, 0.18 * step);
      ringY += (targetY - ringY) * Math.min(1, 0.18 * step);

      const visible = isPointerInside && cursorState !== "hidden";
      const pressScale = isPressed ? 0.78 : 1;

      if (visible) {
        coreEl.style.opacity = cursorState === "text" ? "0.72" : "1";
        coreEl.style.transform = `translate3d(${coreX.toFixed(1)}px, ${coreY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${pressScale})`;

        let ringTransform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0) translate(-50%, -50%)`;
        let ringOpacity = "0.9";
        if (cursorState === "button") {
          ringTransform += ` scale(${isPressed ? 1.15 : 1.42})`;
        } else if (cursorState === "link") {
          ringTransform += ` scaleX(${isPressed ? 1.1 : 1.38}) scaleY(${isPressed ? 0.95 : 1.15})`;
        } else if (cursorState === "interactive") {
          ringTransform += ` scale(${isPressed ? 1.08 : 1.3})`;
        } else if (cursorState === "text") {
          ringTransform += ` scale(0.68)`;
          ringOpacity = "0.35";
        } else {
          ringTransform += ` scale(${pressScale})`;
        }
        ringEl.style.opacity = ringOpacity;
        ringEl.style.transform = ringTransform;
      } else {
        coreEl.style.opacity = "0";
        ringEl.style.opacity = "0";
      }

      if (clickPulseProgress < 1) {
        clickPulseProgress = Math.min(1, clickPulseProgress + dt / 280);
        const eased = 1 - Math.pow(1 - clickPulseProgress, 3);
        const s = 0.45 + eased * 1.35;
        const o = (1 - clickPulseProgress) * 0.85;
        pulseEl.style.opacity = o.toFixed(2);
        pulseEl.style.transform = `translate3d(${clickPulseX.toFixed(1)}px, ${clickPulseY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${s.toFixed(2)})`;
      } else {
        pulseEl.style.opacity = "0";
      }

      // Draw lightweight laser energy filament + capped click sparks
      ctx.clearRect(0, 0, width, height);

      for (let i = trail.length - 1; i >= 0; i--) {
        trail[i].age += dt;
        if (trail[i].age >= trail[i].maxAge) {
          trail.splice(i, 1);
        }
      }

      const isEditorialHome = window.location.pathname === "/";

      if (!isEditorialHome && visible && trail.length > 1) {
        for (let i = 1; i < trail.length; i++) {
          const prev = trail[i - 1];
          const curr = trail[i];
          const alpha = Math.max(0, 1 - curr.age / curr.maxAge) * 0.48;
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.strokeStyle =
            cursorState === "button"
              ? `rgba(168, 85, 247, ${alpha.toFixed(3)})`
              : cursorState === "link"
                ? `rgba(232, 121, 249, ${alpha.toFixed(3)})`
                : `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(0.6, (i / trail.length) * 1.8);
          ctx.lineCap = "round";
          ctx.stroke();
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.age += dt;
        if (isEditorialHome || sp.age >= sp.maxAge) {
          sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * step;
        sp.y += sp.vy * step;
        sp.vx *= 0.94;
        sp.vy *= 0.94;
        const a = Math.max(0, 1 - sp.age / sp.maxAge) * 0.85;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 1.35, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${sp.color}, ${a.toFixed(3)})`;
        ctx.fill();
      }

      const settled =
        Math.abs(targetX - ringX) < 0.25 &&
        Math.abs(targetY - ringY) < 0.25 &&
        trail.length === 0 &&
        sparks.length === 0 &&
        clickPulseProgress >= 1;

      if (settled) {
        rafId = null;
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        isPointerInside = false;
        hideAll();
        return;
      }
      if (!isEnabled) return;

      isPointerInside = true;
      targetX = e.clientX;
      targetY = e.clientY;

      if (coreX < 0) {
        coreX = targetX;
        coreY = targetY;
        ringX = targetX;
        ringY = targetY;
      }

      if (Math.hypot(targetX - lastTrailX, targetY - lastTrailY) >= 4) {
        lastTrailX = targetX;
        lastTrailY = targetY;
        if (trail.length >= 12) {
          trail.shift();
        }
        trail.push({ x: targetX, y: targetY, age: 0, maxAge: 170 });
      }

      applyVisualState(resolveHoverState(e.target));
      scheduleTick();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        hideAll();
        return;
      }
      if (!isEnabled) return;
      isPressed = true;
      const hovered = resolveHoverState(e.target);
      applyVisualState(hovered);
      if (hovered === "hidden") return;

      clickPulseX = e.clientX;
      clickPulseY = e.clientY;
      clickPulseProgress = 0;

      if (sparks.length < 18) {
        const color =
          hovered === "button"
            ? "168, 85, 247"
            : hovered === "link"
              ? "232, 121, 249"
              : "56, 189, 248";
        for (let k = 0; k < 5; k++) {
          const ang = (Math.PI * 2 * k) / 5 + Math.random() * 0.5;
          const spd = 1.6 + Math.random() * 1.4;
          sparks.push({
            x: e.clientX,
            y: e.clientY,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            age: 0,
            maxAge: 260,
            color,
          });
        }
      }
      scheduleTick();
    };

    const handlePointerUp = () => {
      isPressed = false;
      scheduleTick();
    };

    const handlePointerLeave = () => {
      isPointerInside = false;
      hideAll();
    };

    const handleSelectionChange = () => {
      const sel = window.getSelection();
      isSelectingText = Boolean(sel && sel.toString().length > 0);
      if (isSelectingText && isPointerInside && cursorState !== "hidden") {
        applyVisualState("text");
        scheduleTick();
      }
    };

    const handleCapabilityChange = () => {
      isEnabled = fineHoverQuery.matches && !reducedMotionQuery.matches;
      if (!isEnabled) {
        hideAll();
      }
    };

    resizeCanvas();
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);
    document.addEventListener("selectionchange", handleSelectionChange);
    window.addEventListener("resize", resizeCanvas, { passive: true });
    fineHoverQuery.addEventListener("change", handleCapabilityChange);
    reducedMotionQuery.addEventListener("change", handleCapabilityChange);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      syncHtmlAttr(false);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      document.removeEventListener("mouseleave", handlePointerLeave);
      document.removeEventListener("selectionchange", handleSelectionChange);
      window.removeEventListener("resize", resizeCanvas);
      fineHoverQuery.removeEventListener("change", handleCapabilityChange);
      reducedMotionQuery.removeEventListener("change", handleCapabilityChange);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9998] h-full w-full"
      />
      <div
        ref={pulseRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-8 w-8 rounded-full border border-[var(--accent-blue)] opacity-0 will-change-transform"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        data-state="hidden"
        className="akriti-laser-ring pointer-events-none fixed left-0 top-0 z-[9999] h-7 w-7 rounded-full border border-[var(--accent-blue)]/55 opacity-0 will-change-transform"
      >
        <span className="akriti-laser-tick akriti-laser-tick-tl" />
        <span className="akriti-laser-tick akriti-laser-tick-br" />
      </div>
      <div
        ref={coreRef}
        aria-hidden="true"
        data-state="hidden"
        className="akriti-laser-core pointer-events-none fixed left-0 top-0 z-[9999] h-1.5 w-1.5 rounded-full bg-white opacity-0 shadow-[0_0_10px_#38BDF8,0_0_20px_rgba(168,85,247,0.7)] will-change-transform"
      />
    </>
  );
}
