/**
 * Subtle large-scale architectural blueprint motif for Global Vision & Hero accents.
 * Strictly minimal precision geometry — no sci-fi HUD clichés.
 */
export function GlobalMeridianGraphic({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 420"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="meridian-ring" x1="120" y1="40" x2="520" y2="380" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00D4FF" stopOpacity="0.48" />
          <stop offset="50%" stopColor="#CFD8E4" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#D4B87E" stopOpacity="0.44" />
        </linearGradient>
        <radialGradient id="meridian-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#00D4FF" stopOpacity="0.1" />
          <stop offset="65%" stopColor="#0F1A33" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#060C18" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="320" cy="210" r="190" fill="url(#meridian-glow)" />

      {/* Outer concentric precision rings */}
      <circle cx="320" cy="210" r="176" stroke="#CFD8E4" strokeOpacity="0.1" strokeDasharray="3 7" />
      <circle cx="320" cy="210" r="144" stroke="url(#meridian-ring)" strokeWidth="1.2" />

      {/* Meridian ellipses representing global interoperability */}
      <ellipse cx="320" cy="210" rx="144" ry="52" stroke="#CFD8E4" strokeOpacity="0.18" />
      <ellipse cx="320" cy="210" rx="144" ry="104" stroke="#CFD8E4" strokeOpacity="0.11" />
      <ellipse cx="320" cy="210" rx="68" ry="144" stroke="#CFD8E4" strokeOpacity="0.16" />
      <ellipse cx="320" cy="210" rx="112" ry="144" stroke="#CFD8E4" strokeOpacity="0.09" />

      {/* Inclined continuous ribbon orbit echoing the infinity emblem */}
      <ellipse
        cx="320"
        cy="210"
        rx="192"
        ry="64"
        transform="rotate(-18 320 210)"
        stroke="url(#meridian-ring)"
        strokeWidth="1.1"
        strokeOpacity="0.72"
      />
      <ellipse
        cx="320"
        cy="210"
        rx="192"
        ry="64"
        transform="rotate(18 320 210)"
        stroke="#D4B87E"
        strokeWidth="0.9"
        strokeOpacity="0.34"
      />

      {/* Axes & registration crosshairs */}
      <line x1="60" y1="210" x2="580" y2="210" stroke="#CFD8E4" strokeOpacity="0.09" />
      <line x1="320" y1="18" x2="320" y2="402" stroke="#CFD8E4" strokeOpacity="0.09" />

      {/* Architectural anchor nodes (representing interconnected planned divisions, NOT offices) */}
      {[
        { cx: 185, cy: 174, color: '#00D4FF' },
        { cx: 258, cy: 102, color: '#E5EBF2' },
        { cx: 392, cy: 96, color: '#D4B87E' },
        { cx: 454, cy: 168, color: '#00D4FF' },
        { cx: 438, cy: 274, color: '#E5EBF2' },
        { cx: 344, cy: 334, color: '#D4B87E' },
        { cx: 224, cy: 292, color: '#00D4FF' },
        { cx: 320, cy: 210, color: '#E5EBF2' },
      ].map((pt, i) => (
        <g key={i}>
          <circle cx={pt.cx} cy={pt.cy} r="7" fill={pt.color} fillOpacity="0.1" />
          <circle cx={pt.cx} cy={pt.cy} r="2.7" fill={pt.color} />
        </g>
      ))}

      {/* Subtle degree ticks */}
      <text
        x="320"
        y="24"
        textAnchor="middle"
        fill="#8FA1B8"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="Manrope, sans-serif"
        letterSpacing="2.4"
      >
        CONNECTED ARCHITECTURE
      </text>
      <text
        x="320"
        y="406"
        textAnchor="middle"
        fill="#8FA1B8"
        fontSize="9.5"
        fontWeight="600"
        fontFamily="Manrope, sans-serif"
        letterSpacing="2.4"
      >
        GLOBAL VISION · IN PLANNING
      </text>
    </svg>
  );
}
