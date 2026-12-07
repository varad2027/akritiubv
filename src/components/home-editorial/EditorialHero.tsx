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
 * Prioritizes composed display typography, generous negative space,
 * and one restrained art-directed visual focal frame backed by subtle nebula light.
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
      className="section-anchor relative z-10 flex min-h-[calc(100svh-4.5rem)] flex-col justify-between bg-gradient-to-b from-[#06070B]/70 via-[#06070B]/88 to-[#07090F] px-5 pt-10 pb-10 sm:px-8 sm:pt-14 lg:px-12 lg:pt-16"
    >
      {/* Ultra-subtle radial top ambient sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] opacity-60"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 62% 18%, rgba(124, 58, 237, 0.14) 0%, rgba(56, 189, 248, 0.06) 45%, transparent 75%)",
        }}
      />

      {/* Primary Two-Column Editorial Canvas */}
      <div className="mx-auto my-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-7 space-y-6 sm:space-y-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#9CA3B8]">
            {SITE_INFO.institution} {"·"} Annual Technical Festival
          </p>

          <div className="space-y-3">
            <h1
              id="editorial-hero-title"
              className="font-display text-5xl font-bold tracking-[-0.03em] leading-[0.94] text-[#F5F4F0] sm:text-7xl lg:text-[5.25rem]"
            >
              {SITE_INFO.name}
            </h1>
            <p className="font-display text-xl font-medium tracking-[0.14em] uppercase text-[#C4B5FD] sm:text-2xl">
              {SITE_INFO.theme}
            </p>
          </div>

          <p className="max-w-xl text-base leading-relaxed text-[#A8B0C2] sm:text-lg">
            {SITE_INFO.subtitle}
          </p>

          <div className="flex flex-col items-stretch gap-3 pt-1 sm:flex-row sm:items-center sm:gap-5">
            <Link
              href="/events"
              onClick={handleExploreWarp}
              className="focus-ring-nebula inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-[#F5F4F0] px-7 py-3 text-sm font-semibold text-[#06070B] transition-colors hover:bg-white"
            >
              <span>Explore Events</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <a
              href="#home-about"
              className="focus-ring-nebula inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/15 px-6 py-2.5 text-sm font-medium text-[#E2E4EB] transition-colors hover:border-white/35 hover:text-white"
            >
              <span>About the Festival</span>
            </a>
          </div>
        </div>

        {/* Single Restrained Focal Artwork Frame */}
        <div className="lg:col-span-5">
          <figure className="group relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0A0C14]">
            <div className="relative aspect-[4/3] w-full overflow-hidden">
              <Image
                src="/images/nebula-genesis-hero.jpg"
                alt={`${SITE_INFO.name} — ${SITE_INFO.theme} newborn star editorial artwork`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-[58%_45%] transition-transform duration-1000 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06070B]/75 via-transparent to-transparent"
              />
            </div>
            <figcaption className="flex items-center justify-between border-t border-white/[0.08] px-4 py-3 font-mono text-[10px] tracking-[0.18em] uppercase text-[#9CA3B8]">
              <span>{SITE_INFO.theme}</span>
              <span>{SITE_INFO.institution}</span>
            </figcaption>
          </figure>
        </div>
      </div>

      {/* Bottom Hairline Metadata Strip */}
      <div className="mx-auto mt-12 flex w-full max-w-6xl flex-col gap-5 border-t border-white/[0.08] pt-6 sm:mt-16 sm:flex-row sm:items-center sm:justify-between">
        <dl className="grid grid-cols-3 gap-6 sm:flex sm:items-center sm:gap-12">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7D859C]">
              Host
            </dt>
            <dd className="mt-1 text-xs font-medium text-[#E2E4EB] sm:text-sm">
              {SITE_INFO.institution}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7D859C]">
              Schedule
            </dt>
            <dd className="mt-1 font-mono text-xs text-[#E2E4EB] sm:text-sm">
              {SITE_INFO.datesLabel}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#7D859C]">
              Events
            </dt>
            <dd className="mt-1 text-xs font-medium text-[#E2E4EB] sm:text-sm">
              8 Confirmed
            </dd>
          </div>
        </dl>

        <div className="flex items-center justify-between gap-6 sm:justify-end">
          <button
            type="button"
            onClick={handleReplayIntro}
            className="focus-ring-nebula min-h-11 font-mono text-[11px] uppercase tracking-[0.16em] text-[#7D859C] transition-colors hover:text-[#F5F4F0] motion-reduce:hidden cursor-pointer"
          >
            Replay Intro
          </button>

          <a
            href="#home-events"
            className="focus-ring-nebula inline-flex min-h-11 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#A8B0C2] transition-colors hover:text-[#F5F4F0]"
          >
            <span>Scroll to Index</span>
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
