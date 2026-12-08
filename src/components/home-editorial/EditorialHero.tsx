"use client";

import type { MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { usePageTransition } from "@/components/cosmic/PageTransitionProvider";
import { REPLAY_INTRO_EVENT } from "@/lib/motion";
import { SITE_INFO } from "@/lib/navigation";

/**
 * Editorial Hero (`#hero`) — AKRITI 4.0 // NEBULA GENESIS.
 * Composes full-bleed masked artwork with monumental institutional typography,
 * optical reticle accentuation, and an anchored festival summary ledger.
 */
export function EditorialHero() {
  const { navigateWithWarp } = usePageTransition();

  const handleExploreWarp = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    navigateWithWarp("/events", {
      originX: (rect.left + rect.width * 0.5) / Math.max(1, window.innerWidth),
      originY: (rect.top + rect.height * 0.5) / Math.max(1, window.innerHeight),
      accentColor: "#38BDF8",
      secondaryColor: "#7C3AED",
    });
  };

  const handleReplayIntro = () => {
    window.dispatchEvent(new Event(REPLAY_INTRO_EVENT));
  };

  return (
    <section
      id="hero"
      aria-labelledby="editorial-hero-title"
      className="section-anchor relative z-10 flex min-h-[calc(100svh-4.5rem)] flex-col justify-between overflow-hidden bg-[#05070E]"
    >
      {/* Full-Bleed Atmospheric Backdrop Layered with Feathered Obsidian Mask */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 select-none"
      >
        <div className="relative h-full w-full">
          <Image
            src="/images/nebula-genesis-hero.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[72%_42%] opacity-65 sm:opacity-80 lg:object-[64%_45%]"
          />
          {/* Left-to-Right Editorial Contrast Scrim for Crisp Typography */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#05070E] via-[#05070E]/85 to-[#05070E]/20" />
          {/* Top & Bottom Edge Feathering into Document Ground */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#05070E]/75 via-transparent to-[#05070E]" />
          {/* Subtle Warm Amber Focal Diffusion Behind the Newborn Star */}
          <div
            className="absolute inset-0 opacity-50"
            style={{
              background:
                "radial-gradient(ellipse 46% 54% at 74% 46%, rgba(168, 85, 247, 0.16) 0%, rgba(56, 189, 248, 0.08) 45%, transparent 72%)",
            }}
          />
        </div>

        {/* Fine Architectural Frame Accent Aligned to Starfield (Desktop) */}
        <div className="hidden lg:block absolute right-[12%] top-[18%] h-[340px] w-[340px] rounded-full border border-white/[0.08]" />
        <div className="hidden lg:block absolute right-[calc(12%+36px)] top-[calc(18%+36px)] h-[268px] w-[268px] rounded-full border border-dashed border-white/[0.07]" />
      </div>

      {/* Main Content Grid Aligned to Global 7xl Master Grid */}
      <div className="mx-auto my-auto w-full max-w-7xl px-4 pt-12 pb-8 sm:px-6 sm:pt-16 lg:px-8 lg:pt-20">
        <div className="max-w-3xl space-y-7 sm:space-y-9">
          {/* Institutional Masthead Lockup */}
          <div className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/[0.12] bg-[#080B16]/75 px-3.5 py-1.5 backdrop-blur-md sm:gap-3 sm:px-4">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#F97316]"
              aria-hidden="true"
            />
            <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-[#CBD5E1] sm:text-[11px] sm:tracking-[0.24em]">
              {SITE_INFO.institution} {"·"} Technical Festival {"·"} Edition IV
            </span>
          </div>

          {/* Monumental Display Lockup */}
          <div className="space-y-4">
            <h1
              id="editorial-hero-title"
              className="font-display text-[3.25rem] font-bold tracking-[-0.04em] leading-[0.92] text-[#F5F6FA] sm:text-7xl lg:text-[6.25rem]"
            >
              AKRITI{" "}
              <span className="font-light tracking-[-0.02em] text-[#93C5FD]/90">
                4.0
              </span>
            </h1>

            <div className="flex flex-wrap items-center gap-4">
              <span className="h-px w-10 bg-gradient-to-r from-[#F97316] to-[#A855F7]" aria-hidden="true" />
              <p className="font-display text-lg font-medium uppercase tracking-[0.28em] text-[#DDD6FE] sm:text-xl lg:text-2xl">
                {SITE_INFO.theme}
              </p>
            </div>
          </div>

          {/* Editorial Thesis Copy */}
          <p className="max-w-xl text-base leading-relaxed text-[#B4C0D3] sm:text-lg sm:leading-relaxed">
            {SITE_INFO.subtitle}
          </p>

          {/* Focused Primary & Secondary Actions */}
          <div className="flex flex-col items-stretch gap-3 pt-1 sm:flex-row sm:items-center sm:gap-4">
            <Link
              href="/events"
              onClick={handleExploreWarp}
              className="focus-ring-nebula inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-[#F5F6FA] px-7 py-3 text-sm font-semibold text-[#05070E] shadow-[0_8px_32px_rgba(245,246,250,0.12)] transition-all hover:bg-white"
            >
              <span>Explore Events</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <a
              href="#home-about"
              className="focus-ring-nebula inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-[#080B16]/60 px-6 py-3 text-sm font-medium text-[#E2E8F0] backdrop-blur-md transition-colors hover:border-white/35 hover:text-white"
            >
              <span>Discover {SITE_INFO.name}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Anchored Institutional Summary Ledger */}
      <div className="mx-auto w-full max-w-7xl px-4 pb-8 sm:px-6 sm:pb-10 lg:px-8">
        <div className="flex flex-col gap-5 border-t border-white/[0.1] pt-6 lg:flex-row lg:items-center lg:justify-between">
          <dl className="grid grid-cols-2 gap-y-4 gap-x-6 sm:grid-cols-4 sm:gap-0 sm:divide-x sm:divide-white/[0.08]">
            <div className="sm:pr-8">
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7E8FA6]">
                Institution
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#F5F6FA]">
                {SITE_INFO.institution}
              </dd>
            </div>
            <div className="sm:px-8">
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7E8FA6]">
                Theme
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#DDD6FE]">
                {SITE_INFO.theme}
              </dd>
            </div>
            <div className="sm:px-8">
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7E8FA6]">
                Schedule
              </dt>
              <dd className="mt-1 font-mono text-xs text-[#E2E8F0] sm:text-sm">
                {SITE_INFO.datesLabel}
              </dd>
            </div>
            <div className="sm:pl-8">
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#7E8FA6]">
                Line-Up
              </dt>
              <dd className="mt-1 text-sm font-medium text-[#F5F6FA]">
                8 Confirmed Events
              </dd>
            </div>
          </dl>

          <div className="flex items-center justify-between gap-6 border-t border-white/[0.06] pt-4 lg:border-t-0 lg:pt-0">
            <button
              type="button"
              onClick={handleReplayIntro}
              className="focus-ring-nebula min-h-11 font-mono text-[11px] uppercase tracking-[0.16em] text-[#7E8FA6] transition-colors hover:text-[#F5F6FA] motion-reduce:hidden cursor-pointer"
            >
              Replay Intro
            </button>

            <a
              href="#home-events"
              className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#A1B0C8] transition-colors hover:text-[#F5F6FA]"
            >
              <span>Browse Events</span>
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
