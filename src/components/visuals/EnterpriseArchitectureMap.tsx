import { Link } from 'react-router-dom';
import { ArrowRight, BrainCircuit, Cloud, Code2, Cpu, Globe, Search, Server, ShieldCheck } from 'lucide-react';
import { DIVISIONS } from '../../data/brand';
import { StatusBadge } from '../ui/StatusBadge';
import { Reveal } from '../ui/Reveal';

export const DIVISION_VISUALS: Record<string, { src: string; alt: string }> = {
  ai: { src: '/images/division-ai.jpg', alt: 'Layered optical glass and brushed silver neural circuit pathways refracting cyan light' },
  software: { src: '/images/division-software.jpg', alt: 'Modern architectural software engineering studio with dark navy steel beams and daylight' },
  digital: { src: '/images/hero-infinity.jpg', alt: 'Continuous anodized titanium and optical glass ribbon representing digital product continuity' },
  cloud: { src: '/images/division-cloud.jpg', alt: 'Symmetrical midnight-navy enterprise server infrastructure corridor with cyan optical lines' },
  cyber: { src: '/images/division-cyber.jpg', alt: 'Precision titanium locking rings and beveled sapphire glass shielding a core light beam' },
  robotics: { src: '/images/division-robotics.jpg', alt: 'Brushed platinum and carbon-composite industrial robotic actuator arm in a clean lab' },
  research: { src: '/images/research-optics.jpg', alt: 'Precision-machined concentric platinum rings and sapphire optical glass' },
  systems: { src: '/images/division-cloud.jpg', alt: 'Unified enterprise infrastructure and systems connectivity corridor' },
};

const ICONS: Record<string, typeof BrainCircuit> = {
  ai: BrainCircuit,
  software: Code2,
  digital: Globe,
  cloud: Cloud,
  cyber: ShieldCheck,
  robotics: Cpu,
  research: Search,
  systems: Server,
};

type Tier = 'Frontier' | 'Core' | 'Foundation';

const TIER_FOR_CLUSTER: Record<string, Tier> = {
  Frontier: 'Frontier',
  Intelligence: 'Core',
  Platforms: 'Core',
  Infrastructure: 'Foundation',
};

const TIER_ORDER: Tier[] = ['Frontier', 'Core', 'Foundation'];

const TIER_META: Record<Tier, { label: string; description: string }> = {
  Frontier: {
    label: 'Frontier',
    description: 'Long-horizon domains exploring advanced capability and applied research.',
  },
  Core: {
    label: 'Core',
    description: 'Intelligence and platform domains shaping digital products and enterprise experiences.',
  },
  Foundation: {
    label: 'Foundation',
    description: 'Infrastructure, security, and systems that support the wider technology ecosystem.',
  },
};

interface EnterpriseArchitectureMapProps {
  initialSelectedId?: string;
  compact?: boolean;
}

export function EnterpriseArchitectureMap(_props: EnterpriseArchitectureMapProps) {
  const groups = TIER_ORDER.map((tier) => ({
    tier,
    ...TIER_META[tier],
    items: DIVISIONS.filter((d) => (TIER_FOR_CLUSTER[d.cluster] ?? 'Core') === tier),
  }));

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
      {/* Left sidebar */}
      <aside className="lg:col-span-4 min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6A2F]">Enterprise Division Architecture</p>
        <h3 className="mt-4 text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-[#0B162C] sm:text-[2.2rem]">
          A unified structure for planned growth.
        </h3>
        <p className="mt-5 max-w-[38ch] text-[15px] leading-[1.85] text-[#52627A]">
          QORVENDEL is organized as one shared technology ecosystem—connecting planned divisions through
          common standards, governance, and long-term direction.
        </p>

        <div className="mt-8 border border-[#0B162C] bg-[#0B162C] p-6 text-white">
          <div className="flex items-center justify-between gap-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#D7BE7A]">QORVENDEL</p>
            <span className="h-px w-10 bg-[#C8A96A]/70" aria-hidden="true" />
          </div>
          <p className="mt-4 font-[var(--font-display)] text-[1.75rem] font-semibold tracking-[-0.02em] text-white">Shared Core</p>
          <p className="mt-3 text-sm leading-[1.8] text-[#CBD7E4]">
            The common foundation for strategy, design standards, security principles, and future integration across every planned division.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/12 pt-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9FB1C5]">Divisions</p>
              <p className="mt-1 text-lg font-semibold text-white">8 planned</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9FB1C5]">Strategic tiers</p>
              <p className="mt-1 text-lg font-semibold text-white">3 tiers</p>
            </div>
          </div>
        </div>

        <div className="mt-6 border border-[#DCE5EE] bg-[#F8FAFC] p-2">
          <img
            src="/images/qorvendel-hero-banner.jpg"
            alt="QORVENDEL corporate headquarters building"
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full object-cover object-[center_42%]"
          />
          <p className="px-2 pb-1 pt-3 text-xs leading-relaxed text-[#64748B]">
            QORVENDEL headquarters concept — representing the proposed corporate environment.
          </p>
        </div>
      </aside>

      {/* Right main area */}
      <div className="lg:col-span-8 min-w-0">
        <div className="flex flex-col gap-4 border-b border-[#DCE5EE] pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#64748B]">Strategic division tiers</p>
            <p className="mt-2 text-sm leading-[1.75] text-[#64748B]">Explore the planned divisions by tier and open each scope page.</p>
          </div>
          <StatusBadge label="Planned — Not Operational" variant="planned" tone="light" className="self-start sm:self-auto" />
        </div>

        <div className="mt-6 space-y-8">
          {groups.map((group, gIdx) => (
            <Reveal key={group.tier} delay={gIdx * 0.05}>
              <section aria-labelledby={`tier-${group.tier.toLowerCase()}`}>
                <div className="border border-[#DCE5EE] bg-white">
                  <div className="flex flex-col gap-2 border-b border-[#E6EBF1] bg-[#FAFAF8] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-4">
                      <span className="mt-0.5 h-10 w-px bg-[#C8A96A]" aria-hidden="true" />
                      <div>
                        <h4 id={`tier-${group.tier.toLowerCase()}`} className="text-[13px] font-semibold uppercase tracking-[0.2em] text-[#0B162C]">
                          {group.label}
                        </h4>
                        <p className="mt-1.5 text-sm leading-[1.7] text-[#64748B]">{group.description}</p>
                      </div>
                    </div>
                    <p className="pl-5 text-xs font-medium text-[#7A8696] sm:pl-0">{group.items.length} divisions</p>
                  </div>

                  <div className={`grid gap-px bg-[#E6EBF1] ${group.items.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
                    {group.items.map((div) => {
                      const Icon = ICONS[div.id] ?? Server;
                      return (
                        <Link
                          key={div.id}
                          to={`/divisions#${div.id}`}
                          className="group flex min-h-[210px] flex-col bg-white p-5 transition-colors duration-200 hover:bg-[#FBFCFD] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0284A8]"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <span className="inline-flex h-10 w-10 items-center justify-center border border-[#DCE5EE] bg-[#F8FAFC] text-[#0B162C] transition-colors duration-200 group-hover:border-[#0284A8]/40 group-hover:text-[#036988]">
                              <Icon className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden="true" />
                            </span>
                            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A8696]">{div.code}</span>
                          </div>

                          <p className="mt-6 text-lg font-semibold tracking-[-0.01em] text-[#0B162C] transition-colors duration-200 group-hover:text-[#036988]">{div.name}</p>
                          <p className="mt-2 text-sm leading-[1.75] text-[#64748B]">{div.domain}</p>
                          <p className="mt-4 text-sm leading-[1.75] text-[#52627A]">{div.summary}</p>

                          <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-medium text-[#0B162C]">
                            <span className="border-b border-[#CBD5E1] pb-0.5 transition-colors duration-200 group-hover:border-[#0284A8] group-hover:text-[#036988]">Explore scope</span>
                            <ArrowRight className="h-4 w-4 text-[#64748B] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#036988]" aria-hidden="true" />
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </section>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
