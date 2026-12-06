"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Camera, Expand, Sparkles } from "lucide-react";
import { useUniverse } from "@/components/cosmic/UniverseContext";
import { ConceptArtworkPlate } from "@/components/gallery/ConceptArtworkPlate";
import {
  GalleryLightbox,
  type ArchiveGalleryItem,
} from "@/components/gallery/GalleryLightbox";
import { Reveal, SectionReveal } from "@/components/motion/CosmicReveal";
import { GALLERY_CONFIG } from "@/data/gallery";
import {
  COSMIC_EASE,
  COSMIC_VIEWPORT,
  interactiveCardHover,
} from "@/lib/motion";
import { cn } from "@/lib/utils";

const CONCEPT_ARCHIVE_ITEMS: readonly ArchiveGalleryItem[] = [
  {
    id: "concept-plate-origin",
    src: "/images/nebula-genesis-hero.jpg",
    alt: "NEBULA GENESIS key thematic artwork — Concept Artwork · Not Event Photo",
    category: "Concept Artwork · Not Event Photo",
    caption:
      "Key Concept Artwork // Nebula Genesis — thematic origin artwork only (official event photography pending).",
  },
  {
    id: "concept-study-spectrograph",
    src: "",
    studyVariant: "spectrograph",
    alt: "Spectrograph emission study — Concept Artwork · Not Event Photo",
    category: "Concept Artwork · Not Event Photo",
    caption:
      "Concept Study 02 // Emission Spectrograph — algorithmic visual study while campus archives are prepared.",
  },
  {
    id: "concept-study-interferometer",
    src: "",
    studyVariant: "interferometer",
    alt: "Interferometer protostar study — Concept Artwork · Not Event Photo",
    category: "Concept Artwork · Not Event Photo",
    caption:
      "Concept Study 03 // Protostar Limb Interferometer — algorithmic visual study (official photos pending).",
  },
] as const;

/**
 * Sector 07: Gallery — Deep-Space Visual Archive.
 * Asymmetric layered visual plate composition with interactive focus depth,
 * single-use key concept plate + two distinct algorithmic vector studies (never
 * recycling one photo to simulate multiple event moments), and swipe/keyboard Lightbox.
 */
export function GallerySection() {
  const shouldReduceMotion = useReducedMotion();
  const { setGravityWell, reportInteraction } = useUniverse();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [focusedPlateId, setFocusedPlateId] = useState<string>(
    CONCEPT_ARCHIVE_ITEMS[0].id,
  );
  const triggerRef = useRef<HTMLElement | null>(null);

  const items = GALLERY_CONFIG.items;
  const activeGalleryItems: readonly ArchiveGalleryItem[] =
    items.length > 0 ? items : CONCEPT_ARCHIVE_ITEMS;

  const handleClose = useCallback(() => {
    setActiveIndex(null);
    if (triggerRef.current?.isConnected) {
      window.requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  const handleStep = useCallback(
    (direction: -1 | 1) => {
      if (activeGalleryItems.length === 0) return;
      setActiveIndex((prev) => {
        if (prev === null) return 0;
        return (
          (prev + direction + activeGalleryItems.length) %
          activeGalleryItems.length
        );
      });
    },
    [activeGalleryItems.length],
  );

  const highlightPlate = (el: HTMLElement, plateId: string, accent: string) => {
    setFocusedPlateId(plateId);
    reportInteraction(700);
    if (shouldReduceMotion) return;
    const rect = el.getBoundingClientRect();
    setGravityWell({
      active: true,
      x: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      y: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      strength: 0.7,
      radius: 230,
      accentColor: accent,
    });
  };

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="section-anchor relative z-10 border-b border-[var(--border-subtle)] bg-[#04060E]/42 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mb-10 flex flex-col justify-between gap-5 border-b border-[var(--border-subtle)] pb-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.22em] text-[var(--accent-magenta)]">
                <Sparkles
                  className="h-3.5 w-3.5 text-[var(--accent-orange)]"
                  aria-hidden="true"
                />
                <span>Sector 07 {"//"} Deep-Space Visual Archive</span>
              </div>
              <h2
                id="gallery-heading"
                className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
              >
                Memories of the{" "}
                <span className="text-gradient-nebula">Universe</span>
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {GALLERY_CONFIG.subheading}
              </p>
            </div>

            <div className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--border-subtle)] bg-[#080D1B]/85 px-4 py-2 font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)] lg:self-auto">
              <Camera
                className="h-3.5 w-3.5 text-[var(--accent-blue)]"
                aria-hidden="true"
              />
              <span>
                {items.length > 0
                  ? `${items.length} Verified Frames`
                  : "Concept Plates · Photos Pending"}
              </span>
            </div>
          </div>
        </Reveal>

        <SectionReveal>
          {items.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item, idx) => (
                <motion.div
                  key={item.id}
                  whileHover={shouldReduceMotion ? undefined : interactiveCardHover}
                  className={idx === 0 ? "sm:col-span-2 lg:col-span-2" : undefined}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      triggerRef.current = e.currentTarget;
                      setActiveIndex(idx);
                    }}
                    aria-haspopup="dialog"
                    aria-label={`Open ${item.alt} in gallery viewer`}
                    className="focus-ring-nebula group relative block aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[#080D1B] text-left"
                  >
                    <Image
                      src={item.src}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#05070E]/90 via-transparent to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                      <div>
                        {item.category && (
                          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent-blue)]">
                            {item.category}
                          </p>
                        )}
                        <p className="text-sm font-medium text-white">
                          {item.caption ?? item.alt}
                        </p>
                      </div>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-white/20 bg-[#05070E]/70 text-white">
                        <Expand className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                </motion.div>
              ))}
            </div>
          ) : (
            /* Asymmetric Floating Plate Archive Stack — Distinct Editorial Exhibition Layout */
            <div className="space-y-8">
              <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
                {/* Primary Floating Focal Concept Artwork Plate */}
                <motion.figure
                  initial={{ opacity: 0, y: 20, scale: 0.98 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={COSMIC_VIEWPORT}
                  transition={{ duration: 0.55, ease: COSMIC_EASE }}
                  className={cn(
                    "group relative overflow-hidden rounded-xl border bg-[#060913] transition-all duration-300 lg:col-span-7",
                    focusedPlateId === CONCEPT_ARCHIVE_ITEMS[0].id
                      ? "border-[var(--accent-magenta)]/55 shadow-[0_24px_70px_-24px_rgba(232,121,249,0.42)]"
                      : "border-white/15 opacity-95 hover:border-white/30",
                  )}
                >
                  <button
                    type="button"
                    data-plate-focus={CONCEPT_ARCHIVE_ITEMS[0].id}
                    onMouseEnter={(e) =>
                      highlightPlate(e.currentTarget, CONCEPT_ARCHIVE_ITEMS[0].id, "#E879F9")
                    }
                    onFocus={(e) =>
                      highlightPlate(e.currentTarget, CONCEPT_ARCHIVE_ITEMS[0].id, "#E879F9")
                    }
                    onMouseLeave={() => setGravityWell(null)}
                    onClick={(e) => {
                      triggerRef.current = e.currentTarget;
                      setFocusedPlateId(CONCEPT_ARCHIVE_ITEMS[0].id);
                      setActiveIndex(0);
                    }}
                    aria-haspopup="dialog"
                    aria-label="Inspect Key Concept Artwork in Deep-Space Archive viewer"
                    className="focus-ring-nebula relative block aspect-[16/10] w-full text-left"
                  >
                    <Image
                      src="/images/nebula-genesis-hero.jpg"
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      className="object-cover object-[62%_46%] opacity-78 transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#04060E] via-[#04060E]/20 to-transparent"
                    />
                    <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-[#04060E]/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-primary)] backdrop-blur-md">
                      Concept Artwork · Not Event Photo
                    </span>
                    <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--accent-magenta)]">
                          Plate 01 // Origin Key Plate
                        </p>
                        <p className="mt-1 font-display text-lg font-bold text-white sm:text-xl">
                          Nebula Genesis Key Composition
                        </p>
                      </div>
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/20 bg-[#05070E]/80 text-[var(--accent-magenta)] transition-colors group-hover:border-[var(--accent-magenta)]/70">
                        <Expand className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </figcaption>
                  </button>
                </motion.figure>

                {/* Stacked Offset Algorithmic Concept Studies */}
                <div className="flex flex-col gap-5 lg:col-span-5 lg:pt-8">
                  {CONCEPT_ARCHIVE_ITEMS.slice(1).map((study, offsetIdx) => {
                    const plateIdx = offsetIdx + 1;
                    const isFocused = focusedPlateId === study.id;
                    const studyAccent =
                      study.studyVariant === "spectrograph" ? "#E879F9" : "#38BDF8";
                    return (
                      <motion.figure
                        key={study.id}
                        initial={{ opacity: 0, x: 16 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={COSMIC_VIEWPORT}
                        transition={{
                          duration: 0.48,
                          delay: shouldReduceMotion ? 0 : offsetIdx * 0.1,
                          ease: COSMIC_EASE,
                        }}
                        className={cn(
                          "group relative overflow-hidden rounded-xl border bg-[#050812] transition-all duration-300",
                          isFocused
                            ? "border-[var(--accent-blue)]/55 shadow-[0_18px_50px_-20px_rgba(56,189,248,0.38)]"
                            : "border-white/12 hover:border-white/30",
                          offsetIdx === 1 && "lg:ml-6",
                        )}
                      >
                        <button
                          type="button"
                          data-plate-focus={study.id}
                          onMouseEnter={(e) =>
                            highlightPlate(e.currentTarget, study.id, studyAccent)
                          }
                          onFocus={(e) =>
                            highlightPlate(e.currentTarget, study.id, studyAccent)
                          }
                          onMouseLeave={() => setGravityWell(null)}
                          onClick={(e) => {
                            triggerRef.current = e.currentTarget;
                            setFocusedPlateId(study.id);
                            setActiveIndex(plateIdx);
                          }}
                          aria-haspopup="dialog"
                          aria-label={`Inspect ${study.alt}`}
                          className="focus-ring-nebula relative block aspect-[16/9] w-full text-left"
                        >
                          {study.studyVariant && (
                            <ConceptArtworkPlate variant={study.studyVariant} />
                          )}
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-[#04060E]/92 via-transparent to-transparent"
                          />
                          <span className="absolute left-3.5 top-3 rounded-full border border-white/15 bg-[#04060E]/82 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
                            Concept Artwork · Not Event Photo
                          </span>
                          <figcaption className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-4">
                            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--text-primary)]">
                              {study.studyVariant === "spectrograph"
                                ? "Plate 02 // Spectrograph"
                                : "Plate 03 // Interferometer"}
                            </span>
                            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#05070E]/80 text-[var(--accent-blue)]">
                              <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </figcaption>
                        </button>
                      </motion.figure>
                    );
                  })}
                </div>
              </div>

              {/* Minimal Editorial Exhibition Ledger Strip */}
              <div className="flex flex-col justify-between gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {GALLERY_CONFIG.pendingTitle}
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)]">
                    {GALLERY_CONFIG.pendingMessage}
                  </p>
                </div>
                <p className="shrink-0 font-mono text-[11px] uppercase tracking-[0.15em] text-[var(--accent-blue)]">
                  Plates Shown: Concept Only · Not Event Photos
                </p>
              </div>
            </div>
          )}
        </SectionReveal>
      </div>

      <GalleryLightbox
        items={activeGalleryItems}
        activeIndex={activeIndex}
        onClose={handleClose}
        onStep={handleStep}
      />
    </section>
  );
}
