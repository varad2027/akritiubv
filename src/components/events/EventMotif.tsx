import type { EventMotifId } from "@/types/event";

interface EventMotifProps {
  motif: EventMotifId;
  primaryColor: string;
  secondaryColor: string;
  className?: string;
}

/**
 * Distinct astronomical SVG emblem for each confirmed AKRITI 4.0 discovery
 * with lightweight GPU CSS motif-specific motion (orbital drift, filament flow,
 * node twinkle) automatically disabled under prefers-reduced-motion.
 */
export function EventMotif({
  motif,
  primaryColor,
  secondaryColor,
  className,
}: EventMotifProps) {
  return (
    <svg
      viewBox="0 0 120 84"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Shared subtle reference frame */}
      <line
        x1="8"
        y1="42"
        x2="112"
        y2="42"
        stroke="rgba(148,163,184,0.1)"
        strokeWidth="0.7"
      />
      <line
        x1="60"
        y1="8"
        x2="60"
        y2="76"
        stroke="rgba(148,163,184,0.1)"
        strokeWidth="0.7"
      />

      {motif === "lattice" && (
        <g>
          <rect
            x="33"
            y="15"
            width="54"
            height="54"
            rx="6"
            stroke={primaryColor}
            strokeOpacity="0.42"
            strokeWidth="1"
          />
          <line x1="51" y1="15" x2="51" y2="69" stroke="rgba(148,163,184,0.22)" strokeWidth="0.8" />
          <line x1="69" y1="15" x2="69" y2="69" stroke="rgba(148,163,184,0.22)" strokeWidth="0.8" />
          <line x1="33" y1="33" x2="87" y2="33" stroke="rgba(148,163,184,0.22)" strokeWidth="0.8" />
          <line x1="33" y1="51" x2="87" y2="51" stroke="rgba(148,163,184,0.22)" strokeWidth="0.8" />
          <circle cx="42" cy="24" r="3" fill={primaryColor} />
          <circle cx="60" cy="42" r="3.6" fill="#FFFFFF" stroke={primaryColor} strokeWidth="1.5" className="animate-star-twinkle" />
          <circle cx="78" cy="60" r="3" fill={secondaryColor} />
          <line
            x1="42"
            y1="24"
            x2="78"
            y2="60"
            stroke={primaryColor}
            strokeOpacity="0.75"
            strokeWidth="1.15"
            strokeDasharray="4 4"
            className="animate-filament-flow"
          />
        </g>
      )}

      {motif === "compass" && (
        <g>
          <circle
            cx="60"
            cy="42"
            r="27"
            stroke={primaryColor}
            strokeOpacity="0.45"
            strokeWidth="1"
            strokeDasharray="4 4"
            className="animate-orbital-spin"
          />
          <circle cx="60" cy="42" r="16" stroke={secondaryColor} strokeOpacity="0.45" strokeWidth="0.9" />
          <path
            d="M60 12 L64.5 37.5 L90 42 L64.5 46.5 L60 72 L55.5 46.5 L30 42 L55.5 37.5 Z"
            stroke={primaryColor}
            strokeWidth="1.2"
            fill={primaryColor}
            fillOpacity="0.16"
            className="transition-transform duration-500 group-hover:scale-105"
            style={{ transformOrigin: "60px 42px" }}
          />
          <circle cx="60" cy="42" r="3.2" fill="#FFFFFF" className="animate-star-twinkle" />
        </g>
      )}

      {motif === "hex" && (
        <g>
          <polygon
            points="60,14 84,28 84,56 60,70 36,56 36,28"
            stroke={primaryColor}
            strokeWidth="1.2"
            fill={primaryColor}
            fillOpacity="0.12"
          />
          <polygon
            points="60,23 76,32.5 76,51.5 60,61 44,51.5 44,32.5"
            stroke={secondaryColor}
            strokeOpacity="0.65"
            strokeWidth="0.95"
            strokeDasharray="4 3"
            className="animate-orbital-spin"
          />
          <circle cx="60" cy="14" r="2.6" fill="#FFFFFF" className="animate-star-twinkle" />
          <circle cx="84" cy="28" r="2.6" fill={secondaryColor} />
          <circle cx="84" cy="56" r="2.6" fill={primaryColor} />
          <circle cx="60" cy="70" r="2.6" fill="#FFFFFF" className="animate-star-twinkle" style={{ animationDelay: "1.1s" }} />
          <circle cx="36" cy="56" r="2.6" fill={primaryColor} />
          <circle cx="36" cy="28" r="2.6" fill={secondaryColor} />
        </g>
      )}

      {motif === "flow" && (
        <g>
          <path
            d="M22 56 C38 56, 38 24, 60 24 C82 24, 82 56, 98 56"
            stroke={primaryColor}
            strokeWidth="1.4"
            fill="none"
          />
          <path
            d="M22 28 C44 28, 44 60, 60 60 C76 60, 76 28, 98 28"
            stroke={secondaryColor}
            strokeOpacity="0.72"
            strokeWidth="1.15"
            strokeDasharray="5 4"
            fill="none"
            className="animate-filament-flow"
          />
          <circle cx="22" cy="56" r="3.2" fill={primaryColor} />
          <circle cx="60" cy="24" r="3.6" fill="#FFFFFF" stroke={primaryColor} strokeWidth="1.4" className="animate-star-twinkle" />
          <circle cx="60" cy="60" r="3" fill={secondaryColor} />
          <circle cx="98" cy="56" r="3.2" fill={primaryColor} />
        </g>
      )}

      {motif === "pulse" && (
        <g>
          <circle cx="60" cy="42" r="29" stroke={primaryColor} strokeOpacity="0.28" strokeWidth="1" />
          <circle
            cx="60"
            cy="42"
            r="20"
            stroke={secondaryColor}
            strokeOpacity="0.55"
            strokeWidth="1"
            strokeDasharray="4 4"
            className="animate-orbital-spin"
          />
          <circle cx="60" cy="42" r="11" stroke={primaryColor} strokeWidth="1.2" />
          <path
            d="M22 42 H43 L49 30 L56 54 L63 26 L70 49 L76 42 H98"
            stroke="#FFFFFF"
            strokeOpacity="0.92"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="42" r="2.8" fill={primaryColor} className="animate-star-twinkle" />
        </g>
      )}

      {motif === "helix" && (
        <g>
          <path
            d="M26 62 C44 62, 42 22, 60 22 C78 22, 76 62, 94 62"
            stroke={primaryColor}
            strokeWidth="1.35"
          />
          <path
            d="M26 22 C44 22, 42 62, 60 62 C78 62, 76 22, 94 22"
            stroke={secondaryColor}
            strokeOpacity="0.75"
            strokeWidth="1.15"
            strokeDasharray="6 4"
            className="animate-filament-flow"
          />
          <line x1="40" y1="30" x2="40" y2="54" stroke="rgba(148,163,184,0.4)" strokeWidth="1" />
          <line x1="60" y1="22" x2="60" y2="62" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
          <line x1="80" y1="30" x2="80" y2="54" stroke="rgba(148,163,184,0.4)" strokeWidth="1" />
          <circle cx="60" cy="22" r="3" fill="#FFFFFF" className="animate-star-twinkle" />
          <circle cx="60" cy="62" r="3" fill={primaryColor} className="animate-star-twinkle" style={{ animationDelay: "1.2s" }} />
        </g>
      )}

      {motif === "prism" && (
        <g>
          <polygon
            points="60,13 90,63 30,63"
            stroke={primaryColor}
            strokeWidth="1.2"
            fill={primaryColor}
            fillOpacity="0.12"
          />
          <line x1="60" y1="13" x2="60" y2="63" stroke="rgba(148,163,184,0.32)" strokeWidth="0.85" strokeDasharray="3 3" />
          <circle cx="60" cy="36" r="3" fill="#FFFFFF" className="animate-star-twinkle" />
          <circle cx="48" cy="54" r="2.8" fill={primaryColor} />
          <circle cx="72" cy="54" r="3.4" fill={secondaryColor} />
          <circle
            cx="72"
            cy="54"
            r="7.5"
            stroke={secondaryColor}
            strokeOpacity="0.72"
            strokeWidth="1"
            strokeDasharray="3 2"
            className="animate-orbital-spin"
          />
        </g>
      )}

      {motif === "equilibrium" && (
        <g>
          <circle
            cx="34"
            cy="42"
            r="16"
            stroke={primaryColor}
            strokeOpacity="0.52"
            strokeWidth="1"
            strokeDasharray="4 3"
            className="animate-orbital-spin"
          />
          <circle
            cx="86"
            cy="42"
            r="16"
            stroke={secondaryColor}
            strokeOpacity="0.52"
            strokeWidth="1"
            strokeDasharray="4 3"
            className="animate-orbital-spin"
          />
          <line x1="34" y1="42" x2="86" y2="42" stroke="#FFFFFF" strokeOpacity="0.72" strokeWidth="1.25" />
          <circle cx="34" cy="42" r="4" fill={primaryColor} />
          <circle cx="86" cy="42" r="4" fill={secondaryColor} />
          <polygon points="60,34 65,42 60,50 55,42" fill="#FFFFFF" className="animate-star-twinkle" />
        </g>
      )}
    </svg>
  );
}
