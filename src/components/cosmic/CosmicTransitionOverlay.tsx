"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useSafeReducedMotion } from "@/components/motion/CosmicReveal";
import {
  COSMIC_EASE,
  type RouteTransitionMode,
  type RouteTransitionPhase,
  type TransitionStyle,
} from "@/lib/motion";

export interface ActiveOverlayBurst {
  id: number;
  mode: Exclude<RouteTransitionMode, "idle">;
  style?: TransitionStyle;
  phase: Exclude<RouteTransitionPhase, "idle">;
  accentColor: string;
  secondaryColor: string;
  originX: number;
  originY: number;
  directionSign: -1 | 1;
}

interface CosmicTransitionOverlayProps {
  burst: ActiveOverlayBurst | null;
}

function resolveDefaultStyle(burst: ActiveOverlayBurst): TransitionStyle {
  if (burst.style) return burst.style;
  if (burst.mode === "to-events") return "constellation-ignite";
  if (burst.mode === "to-experiences") return "research-portal";
  if (burst.mode === "to-universe") return "orbital-convergence";
  if (burst.mode === "to-contact") return "beacon-pulse";
  if (burst.mode === "to-event") return "portal-activation";
  if (burst.mode === "between-events") {
    return burst.directionSign === -1 ? "spatial-folding" : "wormhole-traversal";
  }
  if (burst.mode === "to-home") return "gravitational-collapse";
  return "dimensional-displacement";
}

/**
 * Curated 7-Style GPU-Composited Transition Choreography Overlay (z-[60]):
 * - `portal-activation`: Homepage -> Event Detail radial hyperdrive warp vortex from origin
 * - `wormhole-traversal`: Forward Event -> Event longitudinal warp corridor + ring slipstream
 * - `spatial-folding`: Reverse Event -> Event counter-rotating geometric plane fold
 * - `gravitational-collapse`: Event -> Homepage orbital singularity pullback & nebula expansion
 * - `dimensional-displacement`: Section anchor jump horizon filament sweep
 * - `cosmic-ripple`: Multi-ring harmonic ripple reset transition
 * - `stellar-ignition`: Milestone Discovery / Genesis unlock special starburst
 * Strictly `pointer-events-none` and omitted under reduced motion.
 */
export function CosmicTransitionOverlay({
  burst,
}: CosmicTransitionOverlayProps) {
  const shouldReduceMotion = useSafeReducedMotion();

  const focalX = burst ? `${(burst.originX * 100).toFixed(1)}%` : "50%";
  const focalY = burst ? `${(burst.originY * 100).toFixed(1)}%` : "48%";
  const resolvedStyle = burst ? resolveDefaultStyle(burst) : "portal-activation";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] overflow-hidden [contain:layout_style_paint]"
    >
      <AnimatePresence mode="sync">
        {burst && !shouldReduceMotion && (
          <motion.div
            key={burst.id}
            data-transition-style={resolvedStyle}
            initial={{ opacity: burst.phase === "outgoing" ? 0 : 0.72 }}
            animate={{
              opacity:
                resolvedStyle === "dimensional-displacement"
                  ? [0, 0.85, 0]
                  : burst.phase === "outgoing"
                    ? [0, 0.96]
                    : [0.88, 1, 0],
            }}
            exit={{ opacity: 0, transition: { duration: 0.2, ease: COSMIC_EASE } }}
            transition={{
              duration:
                burst.phase === "outgoing"
                  ? 0.22
                  : resolvedStyle === "stellar-ignition"
                    ? 0.72
                    : burst.mode === "to-events" ||
                        burst.mode === "to-experiences" ||
                        burst.mode === "to-universe" ||
                        burst.mode === "to-contact" ||
                        burst.mode === "to-home"
                      ? 0.52
                      : burst.mode === "to-event"
                        ? 0.62
                        : burst.mode === "between-events"
                          ? 0.54
                          : 0.46,
              ease: COSMIC_EASE,
            }}
            className="absolute inset-0 flex items-center justify-center"
          >
            {/* Translucent Luminous Tunnel Wash */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  resolvedStyle === "constellation-ignite"
                    ? "radial-gradient(circle at 50% 45%, rgba(56,189,248,0.28) 0%, rgba(124,58,237,0.22) 42%, rgba(5,7,14,0.34) 90%)"
                    : resolvedStyle === "research-portal"
                      ? "radial-gradient(circle at 50% 48%, rgba(34,211,238,0.3) 0%, rgba(232,121,249,0.18) 44%, rgba(5,7,14,0.34) 90%)"
                      : resolvedStyle === "orbital-convergence"
                        ? "radial-gradient(circle at 50% 48%, rgba(168,85,247,0.3) 0%, rgba(56,189,248,0.2) 44%, rgba(5,7,14,0.34) 90%)"
                        : resolvedStyle === "beacon-pulse"
                          ? "radial-gradient(circle at 50% 48%, rgba(249,115,22,0.28) 0%, rgba(56,189,248,0.2) 44%, rgba(5,7,14,0.32) 90%)"
                          : resolvedStyle === "portal-activation"
                            ? `radial-gradient(circle at ${focalX} ${focalY}, ${burst.accentColor}4D 0%, rgba(124, 58, 237, 0.34) 28%, rgba(30, 58, 138, 0.22) 56%, rgba(5, 7, 14, 0.36) 92%)`
                            : resolvedStyle === "wormhole-traversal" || resolvedStyle === "spatial-folding"
                              ? `radial-gradient(circle at 50% 48%, ${burst.accentColor}44 0%, ${burst.secondaryColor}30 34%, rgba(15, 23, 42, 0.28) 64%, rgba(5, 7, 14, 0.34) 92%)`
                              : resolvedStyle === "gravitational-collapse"
                                ? "radial-gradient(circle at 50% 48%, rgba(249, 115, 22, 0.38) 0%, rgba(168, 85, 247, 0.3) 32%, rgba(56, 189, 248, 0.2) 58%, rgba(5, 7, 14, 0.34) 92%)"
                                : resolvedStyle === "stellar-ignition"
                                  ? `radial-gradient(circle at 50% 46%, rgba(255,247,237,0.42) 0%, ${burst.accentColor}38 26%, rgba(168, 85, 247, 0.22) 52%, transparent 80%)`
                                  : `radial-gradient(ellipse 90% 48% at 50% 40%, ${burst.accentColor}30 0%, rgba(124, 58, 237, 0.16) 48%, transparent 82%)`,
              }}
            />

            {/* D1. Constellation Ignite (Home -> Events) */}
            {resolvedStyle === "constellation-ignite" && (
              <motion.svg
                viewBox="0 0 320 220"
                initial={{ opacity: 0, scale: burst.phase === "outgoing" ? 0.88 : 1.06 }}
                animate={{
                  opacity: burst.phase === "outgoing" ? [0, 0.9] : [0.9, 0.75, 0],
                  scale: burst.phase === "outgoing" ? 1 : 1.18,
                }}
                transition={{
                  duration: burst.phase === "outgoing" ? 0.21 : 0.5,
                  ease: COSMIC_EASE,
                }}
                className="h-56 w-80 will-change-transform sm:h-64 sm:w-96"
              >
                <motion.path
                  d="M44 134 L106 76 L162 114 L224 58 L276 122 L162 114 L118 168 L44 134"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.36, ease: COSMIC_EASE }}
                />
                {[
                  [44, 134],
                  [106, 76],
                  [162, 114],
                  [224, 58],
                  [276, 122],
                  [118, 168],
                ].map(([cx, cy], idx) => (
                  <circle
                    key={idx}
                    cx={cx}
                    cy={cy}
                    r={idx === 2 ? 4.5 : 3}
                    fill={idx === 2 ? "#F97316" : "#E0F2FE"}
                  />
                ))}
              </motion.svg>
            )}

            {/* D2. Research Portal (Events -> Experiences) */}
            {resolvedStyle === "research-portal" && (
              <motion.div
                initial={{
                  scale: burst.phase === "outgoing" ? 0.68 : 0.42,
                  rotate: -18,
                  opacity: 0,
                }}
                animate={{
                  scale: burst.phase === "outgoing" ? 1.12 : 1.85,
                  rotate: 22,
                  opacity: burst.phase === "outgoing" ? [0, 0.9] : [0.88, 0.72, 0],
                }}
                transition={{
                  duration: burst.phase === "outgoing" ? 0.21 : 0.5,
                  ease: COSMIC_EASE,
                }}
                className="relative h-64 w-64 will-change-transform sm:h-72 sm:w-72"
              >
                <div className="absolute inset-2 rounded-full border border-cyan-400/75" />
                <div className="absolute inset-10 rotate-45 rounded-2xl border border-dashed border-fuchsia-400/70" />
                <div className="absolute inset-20 rounded-full border border-white/60" />
              </motion.div>
            )}

            {/* D3. Orbital Convergence (Experiences -> Universe) */}
            {resolvedStyle === "orbital-convergence" && (
              <motion.div
                initial={{
                  scale: burst.phase === "outgoing" ? 1.45 : 0.48,
                  opacity: 0,
                }}
                animate={{
                  scale: burst.phase === "outgoing" ? 0.62 : 1.75,
                  opacity: burst.phase === "outgoing" ? [0, 0.9] : [0.9, 0.72, 0],
                }}
                transition={{
                  duration: burst.phase === "outgoing" ? 0.22 : 0.52,
                  ease: COSMIC_EASE,
                }}
                className="relative h-72 w-72 will-change-transform sm:h-80 sm:w-80"
              >
                <div className="absolute inset-0 -rotate-12 rounded-full border border-violet-400/70" />
                <div className="absolute inset-8 rotate-12 rounded-full border border-dashed border-sky-400/75" />
                <div className="absolute inset-20 rounded-full border border-orange-300/65" />
              </motion.div>
            )}

            {/* D4. Communication Beacon Pulse (Universe -> Contact) */}
            {resolvedStyle === "beacon-pulse" && (
              <motion.div
                initial={{ scale: 0.35, opacity: 0.92 }}
                animate={{
                  scale: burst.phase === "outgoing" ? 1.25 : 2.1,
                  opacity: burst.phase === "outgoing" ? [0, 0.92] : [0.92, 0.65, 0],
                }}
                transition={{
                  duration: burst.phase === "outgoing" ? 0.2 : 0.48,
                  ease: COSMIC_EASE,
                }}
                className="relative h-64 w-64 rounded-full border-2 border-orange-400/80 will-change-transform sm:h-72 sm:w-72"
              >
                <div className="absolute inset-6 rounded-full border border-sky-400/75" />
                <div className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-sky-300/80 to-transparent" />
              </motion.div>
            )}

            {/* 1. Portal Activation (Homepage -> Event Detail) */}
            {resolvedStyle === "portal-activation" && (
              <>
                <motion.div
                  initial={{
                    scale: burst.phase === "outgoing" ? 1.45 : 0.35,
                    opacity: 0,
                  }}
                  animate={{
                    scale: burst.phase === "outgoing" ? 0.52 : 1.75,
                    opacity:
                      burst.phase === "outgoing"
                        ? [0, 0.9]
                        : [0.68, 0.95, 0],
                  }}
                  transition={{
                    duration: burst.phase === "outgoing" ? 0.3 : 0.62,
                    ease: COSMIC_EASE,
                  }}
                  className="absolute h-64 w-64 rounded-full border-2 will-change-transform sm:h-80 sm:w-80"
                  style={{
                    left: `calc(${focalX} - 8rem)`,
                    top: `calc(${focalY} - 8rem)`,
                    borderColor: burst.accentColor,
                  }}
                />

                <motion.div
                  initial={{
                    scale: burst.phase === "outgoing" ? 1.25 : 0.52,
                    opacity: burst.phase === "outgoing" ? 0 : 0.78,
                    rotate: -14,
                  }}
                  animate={{
                    scale: burst.phase === "outgoing" ? 0.82 : 1.65,
                    opacity:
                      burst.phase === "outgoing"
                        ? [0, 0.78]
                        : [0.78, 0.92, 0],
                    rotate: burst.phase === "outgoing" ? -4 : 18,
                  }}
                  transition={{
                    duration: burst.phase === "outgoing" ? 0.3 : 0.64,
                    ease: COSMIC_EASE,
                  }}
                  className="relative h-[24rem] w-[24rem] will-change-transform sm:h-[32rem] sm:w-[32rem]"
                  style={{ transform: "translateZ(0)" }}
                >
                  <div
                    className="absolute inset-0 rounded-full opacity-75"
                    style={{
                      backgroundImage: `repeating-conic-gradient(from -0.9deg, ${burst.accentColor}B8 0deg 1.8deg, transparent 1.8deg 22.5deg, rgba(244,246,251,0.75) 22.5deg 24.3deg, transparent 24.3deg 45deg)`,
                      WebkitMaskImage:
                        "radial-gradient(circle, transparent 28%, black 31%, black 90%, transparent 98%)",
                      maskImage:
                        "radial-gradient(circle, transparent 28%, black 31%, black 90%, transparent 98%)",
                    }}
                  />
                  <div
                    className="absolute inset-[7%] rounded-full border-2 border-dashed opacity-80"
                    style={{ borderColor: burst.accentColor }}
                  />
                  <div className="absolute inset-[21%] rounded-full border-2 border-[#A855F7]/85" />
                  <div className="absolute inset-[35%] rounded-full border border-[#E0F2FE]/70" />
                </motion.div>
              </>
            )}

            {/* 2. Wormhole Traversal (Forward Event -> Event) */}
            {resolvedStyle === "wormhole-traversal" && (
              <>
                <motion.div
                  initial={{
                    x: `${burst.directionSign * -45}%`,
                    opacity: 0,
                  }}
                  animate={{
                    x: `${burst.directionSign * 45}%`,
                    opacity: [0, 0.9, 0],
                  }}
                  transition={{
                    duration: burst.phase === "outgoing" ? 0.26 : 0.54,
                    ease: COSMIC_EASE,
                  }}
                  className="absolute inset-y-0 w-2/3 max-w-2xl will-change-transform"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${burst.accentColor}3C, rgba(244, 246, 251, 0.16), ${burst.secondaryColor}34, transparent)`,
                  }}
                />

                <motion.div
                  initial={{
                    scale: burst.phase === "outgoing" ? 1.15 : 0.45,
                    rotate: 0,
                    opacity: burst.phase === "outgoing" ? 0 : 0.7,
                  }}
                  animate={{
                    scale: burst.phase === "outgoing" ? 0.68 : 1.85,
                    rotate: burst.directionSign * 84,
                    opacity:
                      burst.phase === "outgoing"
                        ? [0, 0.85]
                        : [0.7, 0.96, 0],
                  }}
                  transition={{
                    duration: burst.phase === "outgoing" ? 0.26 : 0.56,
                    ease: COSMIC_EASE,
                  }}
                  className="relative h-80 w-80 will-change-transform sm:h-[30rem] sm:w-[30rem]"
                  style={{ transform: "translateZ(0)" }}
                >
                  <div
                    className="absolute inset-[6%] rounded-full border-2 border-dashed opacity-85"
                    style={{ borderColor: burst.accentColor }}
                  />
                  <div
                    className="absolute inset-[17%] rounded-full border-[1.5px] border-dotted opacity-80"
                    style={{ borderColor: burst.secondaryColor }}
                  />
                  <div className="absolute inset-[29%] rounded-full border border-[#F4F6FB]/70" />
                </motion.div>
              </>
            )}

            {/* 3. Spatial Folding (Reverse Event -> Event or Cross Jump) */}
            {resolvedStyle === "spatial-folding" && (
              <motion.div
                initial={{
                  scale: burst.phase === "outgoing" ? 1.1 : 0.65,
                  rotate: -28,
                  opacity: burst.phase === "outgoing" ? 0 : 0.85,
                }}
                animate={{
                  scale: burst.phase === "outgoing" ? 0.76 : 1.55,
                  rotate: 45,
                  opacity: burst.phase === "outgoing" ? [0, 0.88] : [0.85, 0.92, 0],
                }}
                transition={{
                  duration: burst.phase === "outgoing" ? 0.26 : 0.56,
                  ease: COSMIC_EASE,
                }}
                className="relative h-72 w-72 will-change-transform sm:h-[26rem] sm:w-[26rem]"
                style={{ transform: "translateZ(0)" }}
              >
                <div
                  className="absolute inset-4 rotate-45 rounded-3xl border-2 opacity-75"
                  style={{ borderColor: burst.accentColor }}
                />
                <div
                  className="absolute inset-12 -rotate-12 rounded-2xl border border-dashed opacity-80"
                  style={{ borderColor: burst.secondaryColor }}
                />
                <div className="absolute inset-20 rotate-45 rounded-xl border border-white/60" />
              </motion.div>
            )}

            {/* 4. Gravitational Collapse & Expansion (Event -> Homepage) */}
            {resolvedStyle === "gravitational-collapse" && (
              <>
                <motion.div
                  initial={{
                    scale: burst.phase === "outgoing" ? 1.65 : 0.18,
                    opacity: burst.phase === "outgoing" ? 0 : 0.95,
                  }}
                  animate={{
                    scale: burst.phase === "outgoing" ? 0.16 : 2.35,
                    opacity:
                      burst.phase === "outgoing"
                        ? [0, 0.95]
                        : [0.95, 0.72, 0],
                  }}
                  transition={{
                    duration: burst.phase === "outgoing" ? 0.29 : 0.6,
                    ease: COSMIC_EASE,
                  }}
                  className="h-72 w-72 rounded-full will-change-transform sm:h-[26rem] sm:w-[26rem]"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(255, 247, 237, 0.88) 0%, rgba(249, 115, 22, 0.52) 20%, rgba(168, 85, 247, 0.34) 46%, rgba(56, 189, 248, 0.16) 70%, transparent 90%)",
                  }}
                />

                <motion.div
                  initial={{
                    scale: burst.phase === "outgoing" ? 1.5 : 0.32,
                    opacity: burst.phase === "outgoing" ? 0 : 0.85,
                  }}
                  animate={{
                    scale: burst.phase === "outgoing" ? 0.24 : 2.1,
                    opacity:
                      burst.phase === "outgoing"
                        ? [0, 0.82]
                        : [0.85, 0.8, 0],
                  }}
                  transition={{
                    duration: burst.phase === "outgoing" ? 0.29 : 0.6,
                    ease: COSMIC_EASE,
                  }}
                  className="absolute h-80 w-80 rounded-full border-2 border-violet-300/70 shadow-[0_0_54px_rgba(168,85,247,0.45)] sm:h-[30rem] sm:w-[30rem]"
                />
              </>
            )}

            {/* 5. Cosmic Ripple (General Route Reset) */}
            {resolvedStyle === "cosmic-ripple" && (
              <motion.div
                initial={{ scale: 0.28, opacity: 0.88 }}
                animate={{ scale: 2.15, opacity: [0.88, 0.65, 0] }}
                transition={{ duration: 0.58, ease: COSMIC_EASE }}
                className="relative h-72 w-72 rounded-full border-2 will-change-transform sm:h-[26rem] sm:w-[26rem]"
                style={{ borderColor: burst.accentColor }}
              >
                <div
                  className="absolute inset-8 rounded-full border border-dashed opacity-75"
                  style={{ borderColor: burst.secondaryColor }}
                />
              </motion.div>
            )}

            {/* 6. Dimensional Displacement (Same-Page Section Navigation) */}
            {resolvedStyle === "dimensional-displacement" && (
              <motion.div
                initial={{ scaleX: 0.18, opacity: 0, y: "-14vh" }}
                animate={{
                  scaleX: 1.08,
                  opacity: [0, 0.95, 0],
                  y: "10vh",
                }}
                transition={{ duration: 0.48, ease: COSMIC_EASE }}
                className="h-[3px] w-11/12 max-w-5xl rounded-full will-change-transform"
                style={{
                  background: `linear-gradient(90deg, transparent, ${burst.accentColor}, #F4F6FB, ${burst.secondaryColor}, transparent)`,
                  boxShadow: `0 0 28px ${burst.accentColor}88`,
                }}
              />
            )}

            {/* 7. Stellar Ignition (Important Discovery / Genesis Special Transition) */}
            {resolvedStyle === "stellar-ignition" && (
              <motion.div
                initial={{ scale: 0.4, opacity: 0.95, rotate: -12 }}
                animate={{ scale: 1.9, opacity: [0.95, 0.85, 0], rotate: 24 }}
                transition={{ duration: 0.72, ease: COSMIC_EASE }}
                className="relative h-80 w-80 will-change-transform sm:h-[30rem] sm:w-[30rem]"
                style={{ transform: "translateZ(0)" }}
              >
                <div
                  className="absolute inset-0 rounded-full opacity-80"
                  style={{
                    backgroundImage: `repeating-conic-gradient(from 0deg, ${burst.accentColor}C4 0deg 2.2deg, transparent 2.2deg 30deg, rgba(255,247,237,0.85) 30deg 32deg, transparent 32deg 60deg)`,
                    WebkitMaskImage:
                      "radial-gradient(circle, transparent 18%, black 24%, black 88%, transparent 98%)",
                    maskImage:
                      "radial-gradient(circle, transparent 18%, black 24%, black 88%, transparent 98%)",
                  }}
                />
                <div
                  className="absolute inset-[14%] rounded-full border-2 opacity-90"
                  style={{ borderColor: burst.accentColor }}
                />
                <div
                  className="absolute inset-[28%] rotate-45 rounded-2xl border border-white/80 opacity-85"
                />
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
