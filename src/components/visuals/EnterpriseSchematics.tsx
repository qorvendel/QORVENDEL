/**
 * Bespoke precision enterprise SVG schematics for QORVENDEL.
 * Crafted in strict Midnight Navy, Electric Cyan, Platinum Silver, and Champagne Gold.
 * Pure architectural vector geometry — zero cliché robot heads, eagles, or HUD clutter.
 */

export function EcosystemStackGraphic({
  activeCluster,
  className = '',
}: {
  activeCluster?: 'Intelligence' | 'Platforms' | 'Infrastructure' | 'Frontier' | 'All';
  className?: string;
}) {
  const isActive = (layer: string) =>
    !activeCluster || activeCluster === 'All' || activeCluster === layer;

  const layers = [
    {
      id: 'Frontier',
      label: 'FRONTIER & R&D',
      sub: 'Robotics · Research',
      y: 44,
      stroke: '#D4B87E',
      fill: '#0E182B',
    },
    {
      id: 'Intelligence',
      label: 'INTELLIGENCE',
      sub: 'Applied AI & ML',
      y: 112,
      stroke: '#00D4FF',
      fill: '#0C172B',
    },
    {
      id: 'Platforms',
      label: 'PLATFORMS & DIGITAL',
      sub: 'Software · Web & Mobile',
      y: 180,
      stroke: '#CFD8E4',
      fill: '#0A1426',
    },
    {
      id: 'Infrastructure',
      label: 'INFRASTRUCTURE & TRUST',
      sub: 'Cloud · Cyber · Systems',
      y: 248,
      stroke: '#00D4FF',
      fill: '#081122',
    },
  ];

  return (
    <svg
      viewBox="0 0 460 356"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Conceptual four-layer architecture of QORVENDEL's planned technology divisions"
    >
      <defs>
        <linearGradient id="eco-spine" x1="230" y1="24" x2="230" y2="332" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D4B87E" stopOpacity="0.55" />
          <stop offset="50%" stopColor="#00D4FF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#CFD8E4" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {/* Subtle architectural guide frame */}
      <line x1="36" y1="24" x2="424" y2="24" stroke="#CFD8E4" strokeOpacity="0.08" />
      <line x1="36" y1="332" x2="424" y2="332" stroke="#CFD8E4" strokeOpacity="0.08" />
      <line x1="230" y1="24" x2="230" y2="332" stroke="url(#eco-spine)" strokeDasharray="3 5" />

      {layers.map((layer) => {
        const active = isActive(layer.id);
        return (
          <g
            key={layer.id}
            style={{
              opacity: active ? 1 : 0.3,
            }}
          >
            {/* Precision isometric slab */}
            <polygon
              points={`230,${layer.y - 26} 396,${layer.y + 8} 230,${layer.y + 42} 64,${layer.y + 8}`}
              fill={layer.fill}
              stroke={active ? layer.stroke : '#334A77'}
              strokeWidth={active ? 1.3 : 0.8}
              fillOpacity={active ? 0.94 : 0.65}
            />
            {/* Front beveled edge */}
            <polygon
              points={`64,${layer.y + 8} 230,${layer.y + 42} 230,${layer.y + 52} 64,${layer.y + 18}`}
              fill="#040914"
              stroke={active ? layer.stroke : '#22355B'}
              strokeOpacity="0.45"
              strokeWidth="0.7"
            />
            <polygon
              points={`396,${layer.y + 8} 230,${layer.y + 42} 230,${layer.y + 52} 396,${layer.y + 18}`}
              fill="#071022"
              stroke={active ? layer.stroke : '#22355B'}
              strokeOpacity="0.45"
              strokeWidth="0.7"
            />
            {/* Anchor node */}
            <circle
              cx="230"
              cy={layer.y + 8}
              r={active ? 4.5 : 3}
              fill={active ? layer.stroke : '#5A6C85'}
            />
            <circle
              cx="230"
              cy={layer.y + 8}
              r={active ? 10 : 6}
              stroke={active ? layer.stroke : '#5A6C85'}
              strokeOpacity="0.3"
            />
            {/* Callout leader lines */}
            <text
              x="230"
              y={layer.y - 6}
              textAnchor="middle"
              fill={active ? '#F4F7FB' : '#7F91A8'}
              fontSize="9.5"
              fontWeight="600"
              fontFamily="Manrope, sans-serif"
              letterSpacing="1.8"
            >
              {layer.label}
            </text>
            <text
              x="230"
              y={layer.y + 27}
              textAnchor="middle"
              fill={active ? '#A8B6C8' : '#5A6C85'}
              fontSize="8.5"
              fontWeight="500"
              fontFamily="Manrope, sans-serif"
              letterSpacing="0.8"
            >
              {layer.sub}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function ProductBlueprintGraphic({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 420 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="16" y="16" width="388" height="228" rx="2" stroke="#CFD8E4" strokeOpacity="0.16" />
      <line x1="16" y1="54" x2="404" y2="54" stroke="#CFD8E4" strokeOpacity="0.14" />
      <circle cx="34" cy="35" r="3" fill="#00D4FF" fillOpacity="0.8" />
      <circle cx="48" cy="35" r="3" fill="#CFD8E4" fillOpacity="0.35" />
      <circle cx="62" cy="35" r="3" fill="#D4B87E" fillOpacity="0.65" />
      <text
        x="388"
        y="38"
        textAnchor="end"
        fill="#7F91A8"
        fontSize="8.5"
        fontWeight="600"
        fontFamily="Manrope, sans-serif"
        letterSpacing="1.8"
      >
        BLUEPRINT · PRE-LAUNCH
      </text>

      {/* Four modular category wireframe blocks */}
      {[
        { x: 36, y: 74, code: 'PRD-01', title: 'AI TOOLS', accent: '#00D4FF' },
        { x: 218, y: 74, code: 'PRD-02', title: 'BUSINESS', accent: '#CFD8E4' },
        { x: 36, y: 158, code: 'PRD-03', title: 'SAAS CORE', accent: '#00D4FF' },
        { x: 218, y: 158, code: 'PRD-04', title: 'ENTERPRISE', accent: '#D4B87E' },
      ].map((mod) => (
        <g key={mod.code}>
          <rect
            x={mod.x}
            y={mod.y}
            width="166"
            height="68"
            rx="1"
            fill="#0A1428"
            stroke="#CFD8E4"
            strokeOpacity="0.2"
          />
          <line x1={mod.x} y1={mod.y} x2={mod.x + 166} y2={mod.y} stroke={mod.accent} strokeWidth="1.5" strokeOpacity="0.8" />
          <text
            x={mod.x + 14}
            y={mod.y + 24}
            fill={mod.accent}
            fontSize="8"
            fontWeight="600"
            fontFamily="Manrope, sans-serif"
            letterSpacing="1.6"
          >
            {mod.code}
          </text>
          <text
            x={mod.x + 14}
            y={mod.y + 42}
            fill="#E5EBF2"
            fontSize="11"
            fontWeight="600"
            fontFamily="Sora, sans-serif"
          >
            {mod.title}
          </text>
          <text
            x={mod.x + 152}
            y={mod.y + 56}
            textAnchor="end"
            fill="#D4B87E"
            fontSize="7.5"
            fontWeight="600"
            fontFamily="Manrope, sans-serif"
            letterSpacing="1.4"
          >
            COMING SOON
          </text>
        </g>
      ))}
    </svg>
  );
}

export function DeliveryPipelineGraphic({ className = '' }: { className?: string }) {
  const stages = [
    { num: '01', label: 'DISCOVERY', x: 56 },
    { num: '02', label: 'ARCHITECTURE', x: 162 },
    { num: '03', label: 'ENGINEERING', x: 268 },
    { num: '04', label: 'VERIFICATION', x: 374 },
  ];

  return (
    <svg
      viewBox="0 0 430 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="pipe-line" x1="56" y1="60" x2="374" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00D4FF" />
          <stop offset="52%" stopColor="#CFD8E4" />
          <stop offset="100%" stopColor="#D4B87E" />
        </linearGradient>
      </defs>

      <rect x="8" y="12" width="414" height="116" rx="2" stroke="#CFD8E4" strokeOpacity="0.14" fill="#070E1E" />
      <line x1="56" y1="66" x2="374" y2="66" stroke="url(#pipe-line)" strokeWidth="1.5" strokeOpacity="0.7" />

      {stages.map((s, idx) => (
        <g key={s.num}>
          <circle cx={s.x} cy="66" r="14" fill="#0A1428" stroke={idx === 3 ? '#D4B87E' : idx === 0 ? '#00D4FF' : '#CFD8E4'} strokeWidth="1.2" strokeOpacity="0.85" />
          <circle cx={s.x} cy="66" r="4" fill={idx === 3 ? '#D4B87E' : '#00D4FF'} />
          <text
            x={s.x}
            y="38"
            textAnchor="middle"
            fill="#9EB0C6"
            fontSize="8.5"
            fontWeight="600"
            fontFamily="Manrope, sans-serif"
            letterSpacing="1.6"
          >
            {s.num}
          </text>
          <text
            x={s.x}
            y="102"
            textAnchor="middle"
            fill="#E5EBF2"
            fontSize="8"
            fontWeight="600"
            fontFamily="Manrope, sans-serif"
            letterSpacing="1.2"
          >
            {s.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function CareerArchitectureGraphic({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 380 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="8" y="8" width="364" height="184" rx="2" stroke="#CFD8E4" strokeOpacity="0.14" fill="#070E1E" />
      {/* Interconnected rising stepped pathways representing future career growth */}
      {[
        { x: 34, y: 122, w: 68, h: 46, color: '#CFD8E4', label: 'CORE' },
        { x: 118, y: 98, w: 68, h: 70, color: '#00D4FF', label: 'CRAFT' },
        { x: 202, y: 74, w: 68, h: 94, color: '#00D4FF', label: 'DOMAIN' },
        { x: 286, y: 48, w: 60, h: 120, color: '#D4B87E', label: 'STEWARD' },
      ].map((step) => (
        <g key={step.label}>
          <rect
            x={step.x}
            y={step.y}
            width={step.w}
            height={step.h}
            fill="#0A1428"
            stroke={step.color}
            strokeOpacity="0.45"
          />
          <line x1={step.x} y1={step.y} x2={step.x + step.w} y2={step.y} stroke={step.color} strokeWidth="2" />
          <text
            x={step.x + step.w / 2}
            y={step.y + 20}
            textAnchor="middle"
            fill="#E5EBF2"
            fontSize="8"
            fontWeight="600"
            fontFamily="Manrope, sans-serif"
            letterSpacing="1.2"
          >
            {step.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

/**
 * Technical schematic illustrating QORVENDEL RESEARCH's planned
 * inquiry-to-verification loop (no fabricated publication claims).
 */
export function ResearchLatticeGraphic({ className = '' }: { className?: string }) {
  const nodes = [
    { cx: 90, cy: 110, label: 'FRAME', sub: 'Hypothesis', color: '#CFD8E4' },
    { cx: 190, cy: 52, label: 'MODEL', sub: 'Architecture', color: '#00D4FF' },
    { cx: 290, cy: 110, label: 'TEST', sub: 'Evaluation', color: '#00D4FF' },
    { cx: 190, cy: 168, label: 'VERIFY', sub: 'Transparency', color: '#D4B87E' },
  ];

  return (
    <svg
      viewBox="0 0 380 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Conceptual research methodology loop: Frame, Model, Test, Verify"
    >
      <rect x="8" y="8" width="364" height="204" rx="2" stroke="#CFD8E4" strokeOpacity="0.14" fill="#070E1E" />

      {/* Precision lattice diamond & orbital rings */}
      <polygon
        points="190,52 290,110 190,168 90,110"
        stroke="#00D4FF"
        strokeOpacity="0.32"
        strokeWidth="1.2"
        fill="#0A1428"
        fillOpacity="0.5"
      />
      <ellipse cx="190" cy="110" rx="126" ry="52" stroke="#CFD8E4" strokeOpacity="0.1" strokeDasharray="3 5" />
      <line x1="90" y1="110" x2="290" y2="110" stroke="#CFD8E4" strokeOpacity="0.12" />
      <line x1="190" y1="52" x2="190" y2="168" stroke="#CFD8E4" strokeOpacity="0.12" />

      <circle cx="190" cy="110" r="18" fill="#060C18" stroke="#D4B87E" strokeOpacity="0.5" />
      <circle cx="190" cy="110" r="4" fill="#D4B87E" />

      {nodes.map((n) => (
        <g key={n.label}>
          <circle cx={n.cx} cy={n.cy} r="22" fill="#0A1326" stroke={n.color} strokeOpacity="0.7" strokeWidth="1.2" />
          <text
            x={n.cx}
            y={n.cy - 1}
            textAnchor="middle"
            fill="#F8FAFC"
            fontSize="7.5"
            fontWeight="700"
            fontFamily="Manrope, sans-serif"
            letterSpacing="1.2"
          >
            {n.label}
          </text>
          <text
            x={n.cx}
            y={n.cy + 9}
            textAnchor="middle"
            fill="#9EB0C6"
            fontSize="6.5"
            fontWeight="500"
            fontFamily="Manrope, sans-serif"
          >
            {n.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}
