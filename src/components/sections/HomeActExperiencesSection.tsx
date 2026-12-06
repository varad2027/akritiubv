"use client";

import { useState } from "react";
import Link from "next/link";
import { Activity, ArrowRight, FlaskConical, Image as ImageIcon } from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { ConceptArtworkPlate } from "@/components/gallery/ConceptArtworkPlate";
import { Reveal, SectionReveal } from "@/components/motion/CosmicReveal";
import { GALLERY_CONFIG } from "@/data/gallery";
import { WORKSHOPS_CONFIG } from "@/data/workshops";
import { cn } from "@/lib/utils";

const WAVE_PRESETS = [
  { id: "432", label: "432 Hz", d: "M 0 36 Q 36 8, 72 36 T 144 36 T 216 36 T 288 36" },
  { id: "528", label: "528 Hz", d: "M 0 36 Q 24 4, 48 36 T 96 36 T 144 36 T 192 36 T 240 36 T 288 36" },
  { id: "640", label: "640 Hz", d: "M 0 36 Q 18 6, 36 36 T 72 36 T 108 36 T 144 36 T 180 36 T 216 36 T 252 36 T 288 36" },
] as const;

/**
 * ACT III — EXPERIENCES (`#act-experiences`):
 * Asymmetric dual showcase highlighting the Experimental Research Chamber (Workshops)
 * paired with the Deep-Space Visual Archive (Gallery).
 */
export function HomeActExperiencesSection() {
  const { emitCosmicPulse, recordSecretDiscovery, reportInteraction } =
    useUniverse();
  const [presetIdx, setPresetIdx] = useState(0);
  const [sampled, setSampled] = useState(false);

  const activeWave = WAVE_PRESETS[presetIdx] ?? WAVE_PRESETS[0];

  const handleSampleWavefront = (
    e: React.MouseEvent<HTMLButtonElement>,
    idx?: number,
  ) => {
    if (typeof idx === "number") {
      setPresetIdx(idx);
    } else {
      setPresetIdx((p) => (p + 1) % WAVE_PRESETS.length);
    }
    setSampled(true);
    const rect = e.currentTarget.getBoundingClientRect();
    reportInteraction(1800);
    emitCosmicPulse({
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#22D3EE",
      kind: "pulse",
    });
    recordSecretDiscovery(
      "experiences-wavefront-sample",
      "Harmonic Wavefront Sampled",
      "Chamber harmonic wavefront telemetry captured smoothly.",
      "#22D3EE",
    );
  };

  return (
    <section
      id="act-experiences"
      aria-labelledby="act-experiences-heading"
      className="section-anchor relative z-10 border-b border-[var(--border-subtle)] bg-[#04060D]/55 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-cyan-300">
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Act III {"//"} Experiences & Research</span>
              </div>
              <h2
                id="act-experiences-heading"
                className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
              >
                Knowledge Portals &{" "}
                <span className="text-gradient-nebula">Visual Archive</span>
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                Beyond competitive rounds, AKRITI 4.0 houses an experimental research
                chamber for upcoming workshops alongside our deep-space gallery archive.
              </p>
            </div>

            <Link
              href="/experiences"
              data-warp-accent="#22D3EE"
              className="focus-ring-nebula akriti-warp-source inline-flex min-h-11 items-center gap-2 self-start rounded-lg border border-cyan-400/45 bg-cyan-400/10 px-4 py-2.5 font-mono text-xs uppercase tracking-[0.16em] text-cyan-100 transition-all hover:border-cyan-300 hover:bg-cyan-400/20 lg:self-auto"
            >
              <span>Enter Experiences</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <SectionReveal>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Technical Workbench Card — Workshops */}
            <article className="relative flex flex-col justify-between border border-cyan-400/30 bg-[#050A18]/92 p-6 sm:p-8 lg:col-span-6">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 h-4 w-4 border-l-2 border-t-2 border-cyan-400"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-0 h-4 w-4 border-r-2 border-t-2 border-violet-400"
              />

              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300">
                    Research Lab {"//"} Apparatus Preview
                  </span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--accent-orange)]">
                    Schedule TBA
                  </span>
                </div>

                {/* Live Interactive Standing-Wave Preview */}
                <div className="mt-5 rounded-lg border border-white/10 bg-[#03050C] p-4">
                  <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
                    <span>Standing Wave // {activeWave.label}</span>
                    <span className="text-cyan-300">
                      {sampled ? "Wavefront Captured" : "Standby"}
                    </span>
                  </div>
                  <svg viewBox="0 0 288 72" className="h-16 w-full" aria-hidden="true">
                    <line
                      x1="0"
                      y1="36"
                      x2="288"
                      y2="36"
                      stroke="rgba(148,163,184,0.18)"
                      strokeDasharray="3 4"
                    />
                    <path
                      d={activeWave.d}
                      fill="none"
                      stroke="#22D3EE"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </svg>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {WAVE_PRESETS.map((w, idx) => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={(e) => handleSampleWavefront(e, idx)}
                        aria-pressed={presetIdx === idx}
                        className={cn(
                          "focus-ring-nebula inline-flex min-h-11 items-center rounded border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors",
                          presetIdx === idx
                            ? "border-cyan-400 bg-cyan-400/15 text-cyan-100"
                            : "border-white/15 bg-[#070B18] text-[var(--text-secondary)] hover:text-white",
                        )}
                      >
                        {w.label}
                      </button>
                    ))}
                  </div>
                </div>

                <h3 className="mt-6 font-display text-2xl font-bold text-white">
                  {WORKSHOPS_CONFIG.pendingTitle}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {WORKSHOPS_CONFIG.pendingMessage}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                <Link
                  href="/experiences#workshops"
                  data-warp-accent="#22D3EE"
                  className="focus-ring-nebula akriti-warp-source inline-flex min-h-11 items-center gap-2 border border-cyan-400/50 bg-cyan-400/10 px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] text-cyan-100 transition-colors hover:border-cyan-300 hover:bg-cyan-400/20"
                >
                  <span>Open Research Chamber</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={(e) => handleSampleWavefront(e)}
                  className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 border border-white/15 bg-[#070B18] px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] text-[var(--text-secondary)] transition-colors hover:text-white"
                >
                  <Activity className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                  <span>Sample Harmonic</span>
                </button>
              </div>
            </article>

            {/* Right Deep-Space Visual Archive Card — Gallery */}
            <article className="nebula-surface flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[var(--accent-magenta)]">
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    Visual Archive {"//"} Plate Preview
                  </span>
                  <span className="rounded-full border border-white/10 bg-[#05070E]/80 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[var(--text-muted)]">
                    Concept Artwork
                  </span>
                </div>

                <div className="mt-5 aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10">
                  <ConceptArtworkPlate variant="spectrograph" className="h-full w-full" />
                </div>

                <h3 className="mt-6 font-display text-2xl font-bold text-white">
                  {GALLERY_CONFIG.pendingTitle}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {GALLERY_CONFIG.pendingMessage}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[var(--border-subtle)] pt-5">
                <Link
                  href="/experiences#gallery"
                  data-warp-accent="#E879F9"
                  className="focus-ring-nebula akriti-warp-source inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border-nebula)]/55 bg-[var(--accent-purple)]/16 px-4 py-2 font-mono text-xs uppercase tracking-[0.16em] text-white transition-colors hover:border-[var(--accent-magenta)]/70"
                >
                  <span>Explore Visual Archive</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  3 Concept Plates
                </span>
              </div>
            </article>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
}
