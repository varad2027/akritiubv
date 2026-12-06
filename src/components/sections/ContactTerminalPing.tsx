"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Radio, RotateCcw } from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { cn } from "@/lib/utils";

type CarrierStage = "standby" | "acquiring" | "verified";

/**
 * Interactive COMMS_TERMINAL diagnostic controller.
 * Performs a multi-stage signal-acquisition animation and emits a visible
 * background pulse upon diagnostic echo without ever fabricating fake
 * message delivery or unverified email/phone endpoints.
 */
export function ContactTerminalPing() {
  const { emitCosmicPulse, recordSecretDiscovery, setGravityWell, reportInteraction } =
    useUniverse();
  const [stage, setStage] = useState<CarrierStage>("standby");
  const [pingCount, setPingCount] = useState(0);
  const timerRef = useRef<number | null>(null);
  const wellTimerRef = useRef<number | null>(null);
  const btnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (wellTimerRef.current !== null) window.clearTimeout(wellTimerRef.current);
    };
  }, []);

  const handleTransmit = () => {
    if (stage === "acquiring") return;
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);

    const rect = btnRef.current?.getBoundingClientRect();
    const ox = rect
      ? (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth)
      : 0.3;
    const oy = rect
      ? (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight)
      : 0.6;

    reportInteraction(2000);
    setStage("acquiring");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      setGravityWell({
        active: true,
        x: ox,
        y: oy,
        strength: 0.85,
        radius: 220,
        accentColor: "#38BDF8",
      });
    }

    timerRef.current = window.setTimeout(
      () => {
        timerRef.current = null;
        setStage("verified");
        setPingCount((c) => c + 1);
        emitCosmicPulse({
          originX: ox,
          originY: oy,
          accentColor: "#38BDF8",
          kind: "pulse",
        });
        recordSecretDiscovery(
          "subspace-ping",
          "Subspace Ping Transmitted",
          "Diagnostic carrier wave echoed through COMMS_TERMINAL // ICT MARJ.",
          "#38BDF8",
        );
        wellTimerRef.current = window.setTimeout(() => setGravityWell(null), 650);
      },
      reduced ? 60 : 580,
    );
  };

  const handleReset = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setGravityWell(null);
    setStage("standby");
  };

  return (
    <div className="space-y-3 pt-1">
      {/* Decorative Signal Acquisition Readout Bar */}
      <div className="rounded-lg border border-white/10 bg-[#040710]/90 p-3 font-mono text-[11px]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[var(--text-muted)]">
            CARRIER DIAGNOSTIC{" "}
            {stage === "acquiring"
              ? "// LOCKING..."
              : stage === "verified"
                ? `// ECHO #${pingCount} VERIFIED`
                : "// STANDBY"}
          </span>
          <span
            className={cn(
              "uppercase tracking-wider",
              stage === "verified"
                ? "text-[var(--accent-blue)]"
                : stage === "acquiring"
                  ? "text-cyan-300"
                  : "text-[var(--accent-orange)]",
            )}
          >
            {stage === "verified"
              ? "Signal Echo Confirmed"
              : stage === "acquiring"
                ? "Scanning"
                : "Endpoints Pending"}
          </span>
        </div>

        {/* Acquisition Sweep Progress Track */}
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              stage === "standby"
                ? "w-1/6 bg-[var(--accent-orange)]/65"
                : stage === "acquiring"
                  ? "w-4/6 bg-cyan-400"
                  : "w-full bg-[var(--accent-blue)]",
            )}
          />
        </div>

        <p className="mt-2 text-[10px] leading-relaxed text-[var(--text-secondary)]">
          {stage === "verified"
            ? "Diagnostic carrier echo completed visually. Note: external messaging channel is not yet connected — official ICT MARJ contact links remain pending."
            : stage === "acquiring"
              ? "Synchronizing diagnostic beacon with persistent cosmic starfield..."
              : "Test carrier wave diagnostics locally. Inquiry channels remain offline until verified details are published."}
        </p>
      </div>

      {/* Action Buttons (min 44x44px) */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          ref={btnRef}
          type="button"
          onClick={handleTransmit}
          disabled={stage === "acquiring"}
          className={cn(
            "focus-ring-nebula inline-flex min-h-11 items-center gap-2 rounded-md border px-4 py-2 font-mono text-xs uppercase tracking-wider transition-all active:scale-[0.98]",
            stage === "verified"
              ? "border-[var(--accent-blue)]/70 bg-[var(--accent-blue)]/18 text-white hover:bg-[var(--accent-blue)]/25"
              : "border-[var(--accent-blue)]/45 bg-[var(--accent-blue)]/10 text-[var(--text-primary)] hover:border-[var(--accent-blue)]/80 hover:bg-[var(--accent-blue)]/20",
            stage === "acquiring" && "cursor-wait opacity-80",
          )}
        >
          {stage === "verified" ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--accent-blue)]" aria-hidden="true" />
          ) : (
            <Radio
              className="h-3.5 w-3.5 text-[var(--accent-blue)] motion-safe:animate-pulse"
              aria-hidden="true"
            />
          )}
          <span>
            {stage === "acquiring"
              ? "Acquiring Carrier..."
              : stage === "verified"
                ? `Re-Ping Carrier (${pingCount})`
                : "Acquire Signal Carrier"}
          </span>
        </button>

        {stage !== "standby" && (
          <button
            type="button"
            onClick={handleReset}
            className="focus-ring-nebula inline-flex min-h-11 items-center gap-1.5 rounded-md border border-white/15 bg-[#060B18] px-3.5 py-2 font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)] transition-colors hover:border-white/30 hover:text-white active:scale-[0.98]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Terminal</span>
          </button>
        )}
      </div>
    </div>
  );
}
