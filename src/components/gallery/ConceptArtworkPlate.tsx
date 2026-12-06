"use client";

export type ConceptStudyVariant = "spectrograph" | "interferometer";

interface ConceptArtworkPlateProps {
  variant: ConceptStudyVariant;
  className?: string;
}

/**
 * Distinct procedural deep-space vector artwork plates for Gallery concept studies,
 * avoiding repetitive raster reuse while genuine festival photographs are pending.
 */
export function ConceptArtworkPlate({
  variant,
  className,
}: ConceptArtworkPlateProps) {
  if (variant === "spectrograph") {
    return (
      <div
        className={`relative h-full w-full overflow-hidden bg-[radial-gradient(ellipse_at_28%_35%,rgba(232,121,249,0.34),rgba(56,189,248,0.16)_46%,#040711_86%)] ${className ?? ""}`}
      >
        <svg
          viewBox="0 0 640 380"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="spec-prism-band" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.1" />
              <stop offset="35%" stopColor="#22D3EE" stopOpacity="0.65" />
              <stop offset="65%" stopColor="#A855F7" stopOpacity="0.72" />
              <stop offset="88%" stopColor="#F97316" stopOpacity="0.58" />
              <stop offset="100%" stopColor="#F97316" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          {/* Spectral Emission Lines */}
          {[72, 118, 174, 240, 298, 342, 412, 486, 548].map((x, idx) => (
            <line
              key={x}
              x1={x}
              y1={36 + (idx % 3) * 18}
              x2={x}
              y2={340 - (idx % 2) * 26}
              stroke={idx % 2 === 0 ? "#E879F9" : "#38BDF8"}
              strokeOpacity={0.2 + (idx % 3) * 0.14}
              strokeWidth={idx % 3 === 0 ? 2 : 1}
              strokeDasharray={idx % 2 === 0 ? "4 8" : undefined}
            />
          ))}
          <path
            d="M 24 220 C 160 110, 260 280, 390 155 C 480 68, 560 190, 620 120"
            fill="none"
            stroke="url(#spec-prism-band)"
            strokeWidth="3.2"
          />
          <path
            d="M 24 248 C 170 158, 285 310, 410 190 C 500 115, 575 215, 620 156"
            fill="none"
            stroke="rgba(56,189,248,0.42)"
            strokeWidth="1.4"
            strokeDasharray="10 6"
          />
          <circle
            cx="390"
            cy="155"
            r="34"
            fill="none"
            stroke="rgba(232,121,249,0.52)"
            strokeWidth="1.2"
            className="animate-orbital-spin motion-reduce:animate-none"
            style={{ transformOrigin: "390px 155px" }}
          />
          <circle cx="390" cy="155" r="5" fill="#FFF7ED" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[radial-gradient(circle_at_68%_42%,rgba(56,189,248,0.32),rgba(124,58,237,0.22)_46%,#040711_86%)] ${className ?? ""}`}
    >
      <svg
        viewBox="0 0 640 380"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <circle
          cx="410"
          cy="185"
          r="156"
          fill="none"
          stroke="rgba(56,189,248,0.3)"
          strokeWidth="1.1"
          strokeDasharray="8 10"
        />
        <circle
          cx="410"
          cy="185"
          r="112"
          fill="none"
          stroke="rgba(168,85,247,0.5)"
          strokeWidth="1.4"
          className="animate-orbital-spin-reverse motion-reduce:animate-none"
          style={{ transformOrigin: "410px 185px" }}
        />
        <circle
          cx="410"
          cy="185"
          r="66"
          fill="rgba(5, 7, 14, 0.55)"
          stroke="#F97316"
          strokeOpacity="0.68"
          strokeWidth="1.6"
        />
        <line x1="80" y1="185" x2="585" y2="185" stroke="rgba(244,246,251,0.24)" strokeWidth="1" />
        <line x1="410" y1="24" x2="410" y2="346" stroke="rgba(244,246,251,0.24)" strokeWidth="1" />
        <circle cx="410" cy="185" r="14" fill="#FFF7ED" fillOpacity="0.92" />
        <circle cx="170" cy="126" r="3.5" fill="#38BDF8" />
        <circle cx="242" cy="264" r="3" fill="#E879F9" />
      </svg>
    </div>
  );
}
