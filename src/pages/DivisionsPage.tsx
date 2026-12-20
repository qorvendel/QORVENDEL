import { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { DIVISIONS, type DivisionCluster } from '../data/brand';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageHero } from '../components/ui/PageHero';
import { Section, SectionEyebrow } from '../components/ui/Section';
import { Container } from '../components/ui/Container';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/FeedbackStates';
import { Reveal } from '../components/ui/Reveal';
import { Button } from '../components/ui/Button';
import { EnterpriseArchitectureMap, DIVISION_VISUALS } from '../components/visuals/EnterpriseArchitectureMap';

const FEATURED_VISUAL_DIVISIONS = new Set(['ai', 'software', 'cloud', 'cyber', 'robotics', 'research']);

const CLUSTERS: readonly ('All' | DivisionCluster)[] = [
  'All',
  'Intelligence',
  'Platforms',
  'Infrastructure',
  'Frontier',
];

const CLUSTER_ROLES: {
  cluster: DivisionCluster;
  divisions: string;
  role: string;
}[] = [
  {
    cluster: 'Intelligence',
    divisions: 'QORVENDEL AI',
    role: 'Applied machine learning, workflow augmentation, and evaluation frameworks.',
  },
  {
    cluster: 'Platforms',
    divisions: 'QORVENDEL SOFTWARE, QORVENDEL DIGITAL',
    role: 'SaaS, enterprise software, web platforms, and cross-platform mobile engineering.',
  },
  {
    cluster: 'Infrastructure',
    divisions: 'QORVENDEL CLOUD, QORVENDEL CYBER, QORVENDEL SYSTEMS',
    role: 'Cloud foundations, defense-in-depth security, and unified systems integration.',
  },
  {
    cluster: 'Frontier',
    divisions: 'QORVENDEL ROBOTICS, QORVENDEL RESEARCH',
    role: 'Long-horizon automation concepts and exploratory R&D validation.',
  },
];

export function DivisionsPage() {
  const [selectedCluster, setSelectedCluster] = useState<'All' | DivisionCluster>('All');
  const [query, setQuery] = useState('');

  usePageMeta({
    title: 'Technology Divisions',
    description:
      'Explore all eight planned QORVENDEL technology divisions spanning AI, software, digital, cloud, cybersecurity, robotics, research, and systems integration.',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DIVISIONS.filter((div) => {
      const matchesCluster = selectedCluster === 'All' || div.cluster === selectedCluster;
      const matchesQuery =
        !q ||
        div.name.toLowerCase().includes(q) ||
        div.domain.toLowerCase().includes(q) ||
        div.summary.toLowerCase().includes(q) ||
        div.focusAreas.some((area) => area.toLowerCase().includes(q));
      return matchesCluster && matchesQuery;
    });
  }, [selectedCluster, query]);

  const resetFilters = () => {
    setSelectedCluster('All');
    setQuery('');
  };

  return (
    <>
      <PageHero
        code="Divisions"
        eyebrow="Multi-Division Blueprint"
        title="Eight planned technology divisions under one coherent standard."
        description="Each division outlines a long-term domain mandate across software, AI, infrastructure, security, automation, and research. None are currently represented as operational business units."
        badgeLabel="Planned — not currently operational"
        badgeVariant="planned"
        meta={[
          { label: 'Planned divisions', value: '8 divisions across 4 clusters' },
          { label: 'Operational status', value: 'Planning phase only' },
          { label: 'Shared governance', value: 'Unified core standards' },
        ]}
      />

      {/* Interactive Division Topology */}
      <Section tone="surface" className="border-b border-[#E2E8F0]">
        <Container>
          <div className="mb-10 max-w-2xl">
            <SectionEyebrow code="01" label="Architecture Map" tone="light" />
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.022em] text-[#0B162C]">
              How each planned division connects across the enterprise.
            </h2>
          </div>
          <EnterpriseArchitectureMap initialSelectedId="ai" />
        </Container>
      </Section>

      {/* Filter & open hairline specification rows */}
      <Section tone="light">
        <Container>
          <div className="flex flex-col gap-6 border-b border-[#E2E8F0] pb-6 lg:flex-row lg:items-center lg:justify-between">
            <div
              role="tablist"
              aria-label="Filter planned divisions by domain group"
              className="flex flex-wrap gap-6"
            >
              {CLUSTERS.map((cluster) => {
                const active = selectedCluster === cluster;
                return (
                  <button
                    key={cluster}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCluster(cluster)}
                    className={`border-b-2 pb-2 text-sm cursor-pointer ${ active ? 'border-[#0B162C] font-semibold text-[#0B162C]' : 'border-transparent font-medium text-[#52627A] hover:text-[#0B162C]' }`}
                  >
                    {cluster}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52627A]"
                aria-hidden="true"
              />
              <label htmlFor="division-search" className="sr-only">
                Search planned divisions
              </label>
              <input
                id="division-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by name or focus..."
                className="w-full rounded-[2px] border border-[#CBD5E1] bg-white py-2 pl-9 pr-8 text-sm text-[#0F172A] placeholder:text-[#52627A] focus:border-[#0284A8] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#52627A] hover:text-[#0B162C] cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <p className="mt-5 text-xs text-[#52627A]">
            Showing <span className="tabular-nums font-medium text-[#0F172A]">{filtered.length}</span>{' '}
            of <span className="tabular-nums">{DIVISIONS.length}</span> planned divisions. All
            divisions below are future organizational concepts and are not currently operational.
          </p>

          <div className="mt-8">
            {filtered.length === 0 ? (
              <EmptyState
                tone="light"
                title="No planned divisions match your filter"
                description="Try another search term or reset the domain filter to view all eight planned divisions."
                actionLabel="Reset filters"
                onAction={resetFilters}
              />
            ) : (
              <div className="divide-y divide-[#E2E8F0] border-b border-[#E2E8F0]">
                {filtered.map((div, index) => (
                  <Reveal key={div.id} delay={Math.min(index * 0.03, 0.12)}>
                    <article
                      id={div.id}
                      className="group grid gap-8 py-12 scroll-mt-24 lg:grid-cols-12 lg:gap-12 hover:bg-[#F8FAFC] lg:-mx-6 lg:px-6 rounded-[2px]"
                    >
                      <div className="lg:col-span-4 space-y-3">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-semibold text-[#036988] tabular-nums">
                            {div.code} · {div.cluster}
                          </span>
                        </div>
                        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#0B162C]">
                          {div.name}
                        </h2>
                        <p className="text-sm font-medium text-[#475569]">{div.domain}</p>
                        <div className="pt-1">
                          <StatusBadge label="Planned division" variant="planned" tone="light" />
                        </div>
                        {FEATURED_VISUAL_DIVISIONS.has(div.id) && DIVISION_VISUALS[div.id] && (
                          <div className="group pt-3">
                            <div className="overflow-hidden rounded-[2px] border border-[#E6EAF0] bg-[#071124]">
                              <img
                                src={DIVISION_VISUALS[div.id].src}
                                alt={DIVISION_VISUALS[div.id].alt}
                                loading="lazy"
                                decoding="async"
                                className="aspect-[16/9] w-full object-cover"
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="lg:col-span-8 space-y-6">
                        <p className="text-[1rem] leading-[1.78] text-[#334155]">{div.summary}</p>
                        <p className="text-sm leading-relaxed text-[#475569]">
                          <strong className="font-semibold text-[#0B162C]">Planned mandate:</strong>{' '}
                          {div.mandate}
                        </p>
                        <ul className="grid gap-2.5 pt-2 sm:grid-cols-2">
                          {div.focusAreas.map((area) => (
                            <li
                              key={area}
                              className="flex items-start gap-2.5 text-sm text-[#334155]"
                            >
                              <span
                                className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#0284A8]"
                                aria-hidden="true"
                              />
                              <span>{area}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </Container>
      </Section>

      {/* Clean Architecture Summary Table */}
      <Section tone="surface" className="border-t border-[#E2E8F0]">
        <Container>
          <SectionEyebrow code="Summary" label="Domain Architecture Table" tone="light" />
          <h2 className="mt-4 text-3xl font-semibold tracking-[-0.022em] text-[#0B162C]">
            How the eight planned divisions align.
          </h2>

          <div className="mt-10 overflow-x-auto bg-white border border-[#E6EAF0] rounded-[2px]">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#334155]">
                  <th className="px-6 py-4">Cluster</th>
                  <th className="px-6 py-4">Planned Divisions</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {CLUSTER_ROLES.map((row) => (
                  <tr key={row.cluster} className="hover:bg-[#F8FAFC]">
                    <td className="px-6 py-5 font-semibold text-[#0B162C] whitespace-nowrap">
                      {row.cluster}
                    </td>
                    <td className="px-6 py-5 text-[#036988] text-xs font-semibold">
                      {row.divisions}
                    </td>
                    <td className="px-6 py-5 text-[#475569]">{row.role}</td>
                    <td className="px-6 py-5 text-right whitespace-nowrap">
                      <StatusBadge label="Planned" variant="planned" tone="light" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-12 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between border-t border-[#CBD5E1] pt-8">
            <p className="text-sm text-[#475569]">
              Inspect upcoming product categories aligned with these planned divisions.
            </p>
            <Button to="/products" variant="primary" tone="light">
              View product roadmap
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
}
