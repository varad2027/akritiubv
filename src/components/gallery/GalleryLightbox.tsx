"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  ConceptArtworkPlate,
  type ConceptStudyVariant,
} from "@/components/gallery/ConceptArtworkPlate";
import { COSMIC_EASE } from "@/lib/motion";
import { lockDocumentScroll } from "@/lib/scrollLock";
import type { GalleryItem } from "@/types/gallery";

export interface ArchiveGalleryItem extends GalleryItem {
  studyVariant?: ConceptStudyVariant;
}

interface GalleryLightboxProps {
  items: readonly ArchiveGalleryItem[];
  activeIndex: number | null;
  onClose: () => void;
  onStep: (direction: -1 | 1) => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [tabindex]:not([tabindex="-1"])';

const subscribeNoop = () => () => {};
const getTrueSnapshot = () => true;
const getFalseSnapshot = () => false;

/**
 * Accessible keyboard & swipe-navigable depth lightbox for gallery items and concept studies,
 * rendered via document.body portal to avoid ancestor transform clipping.
 */
export function GalleryLightbox({
  items,
  activeIndex,
  onClose,
  onStep,
}: GalleryLightboxProps) {
  const isMounted = useSyncExternalStore(
    subscribeNoop,
    getTrueSnapshot,
    getFalseSnapshot,
  );
  const shouldReduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const activeItem =
    activeIndex !== null && items[activeIndex] ? items[activeIndex] : null;

  useEffect(() => {
    if (!activeItem) return;

    const unlockScroll = lockDocumentScroll();
    const raf = window.requestAnimationFrame(() => closeBtnRef.current?.focus());

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        onStep(-1);
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        onStep(1);
        return;
      }
      if (e.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("keydown", handleKeyDown);
      unlockScroll();
    };
  }, [activeItem, onClose, onStep]);

  if (!isMounted) return null;

  return createPortal(
    <AnimatePresence>
      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Gallery image viewer"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.05 : 0.2 }}
            onClick={onClose}
            className="fixed inset-0 touch-none overscroll-contain bg-[#03050B]/92 backdrop-blur-md"
            aria-hidden="true"
          />

          <motion.div
            ref={dialogRef}
            data-modal-scroll="true"
            initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.24, ease: COSMIC_EASE }}
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const startX = touchStartXRef.current;
              touchStartXRef.current = null;
              if (startX === null) return;
              const endX = e.changedTouches[0]?.clientX;
              if (typeof endX !== "number") return;
              const delta = endX - startX;
              if (Math.abs(delta) >= 45) {
                onStep(delta < 0 ? 1 : -1);
              }
            }}
            className="relative z-10 flex max-h-[92svh] w-full max-w-4xl flex-col overflow-y-auto overscroll-contain rounded-2xl border border-[var(--border-subtle)] bg-[#080D1B] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3 sm:px-6">
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                Archive {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(items.length).padStart(2, "0")}
                {activeItem.category ? ` · ${activeItem.category}` : ""}
              </p>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Close image viewer"
                className="focus-ring-nebula inline-flex h-11 w-11 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[#05070E]/75 text-[var(--text-secondary)] hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-[16/10] max-h-[60svh] w-full overflow-hidden bg-[#03050B]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeItem.id}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, scale: 0.965 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: shouldReduceMotion ? 0.05 : 0.26, ease: COSMIC_EASE }}
                  className="relative h-full w-full"
                >
                  {activeItem.studyVariant ? (
                    <ConceptArtworkPlate variant={activeItem.studyVariant} />
                  ) : (
                    <Image
                      src={activeItem.src}
                      alt={activeItem.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 896px"
                      className="object-contain"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex flex-col gap-3 border-t border-[var(--border-subtle)] px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-sm text-[var(--text-secondary)]">
                {activeItem.caption ?? activeItem.alt}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onStep(-1)}
                  aria-label="Previous gallery image"
                  className="focus-ring-nebula inline-flex min-h-11 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[#05070E]/70 px-3.5 font-mono text-xs text-[var(--text-secondary)] hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => onStep(1)}
                  aria-label="Next gallery image"
                  className="focus-ring-nebula inline-flex min-h-11 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[#05070E]/70 px-3.5 font-mono text-xs text-[var(--text-secondary)] hover:text-white"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
