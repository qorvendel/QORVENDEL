import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/brand';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageHero } from '../components/ui/PageHero';
import { Section, SectionEyebrow } from '../components/ui/Section';
import { Container } from '../components/ui/Container';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/FeedbackStates';
import { Reveal } from '../components/ui/Reveal';
import { Button } from '../components/ui/Button';

type StatusFilter = 'All' | 'Launched' | 'Coming Soon';

const READINESS_CRITERIA = [
  {
    index: '01',
    title: 'Security by design',
    description:
      'Threat modeling, least-privilege access, and data protection reviews prior to public launch.',
  },
  {
    index: '02',
    title: 'Modular architecture',
    description:
      'Cleanly bounded APIs and data models designed for long-term maintainability.',
  },
  {
    index: '03',
    title: 'Accessibility standards',
    description:
      'Keyboard-navigable, high-contrast interfaces built for inclusive everyday operation.',
  },
  {
    index: '04',
    title: 'Interoperability',
    description:
      'Standards-based export, authentication, and integration layers avoiding unnecessary lock-in.',
  },
];

export function ProductsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  usePageMeta({
    title: 'Products',
    description:
      'Upcoming QORVENDEL product categories including AI-Powered Tools, Business Software, SaaS Platforms, and Enterprise Solutions. All categories are currently Coming Soon.',
  });

  const filtered = useMemo(() => {
    return PRODUCT_CATEGORIES.filter((cat) => {
      const matchCat = selectedCategory === 'all' || cat.id === selectedCategory;
      const matchStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Coming Soon' && cat.status === 'COMING SOON');
      return matchCat && matchStatus;
    });
  }, [selectedCategory, statusFilter]);

  return (
    <>
      <PageHero
        code="Products"
        eyebrow="Future Product Architecture"
        title="Product categories planned for disciplined future release."
        description="Explore the four core categories shaping QORVENDEL's future product portfolio. No commercial products or customer deployments are live yet — every category is labeled Coming Soon."
        badgeLabel="Coming soon"
        badgeVariant="coming-soon"
        meta={[
          { label: 'Planned categories', value: '4 product categories' },
          { label: 'Release status', value: 'Coming soon' },
          { label: 'Commercial launches', value: 'None currently live' },
        ]}
      />

      {/* Quiet filter strip */}
      <Section tone="surface" className="py-8 sm:py-10 border-b border-[#E2E8F0]">
        <Container className="space-y-5">
          <p className="text-sm leading-relaxed text-[#475569] border-l-2 border-[#0284A8] pl-4">
            <strong className="font-semibold text-[#0B162C]">Pre-launch notice:</strong> QORVENDEL
            has not launched public software products or onboarded commercial customers. Listed
            categories represent planned areas of development only.
          </p>

          <div className="flex flex-col gap-4 pt-2 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-5" role="group" aria-label="Filter by product category">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`border-b-2 pb-1.5 text-sm cursor-pointer ${ selectedCategory === 'all' ? 'border-[#0B162C] font-semibold text-[#0B162C]' : 'border-transparent font-medium text-[#52627A] hover:text-[#0B162C]' }`}
              >
                All categories
              </button>
              {PRODUCT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`border-b-2 pb-1.5 text-sm cursor-pointer ${ selectedCategory === cat.id ? 'border-[#0B162C] font-semibold text-[#0B162C]' : 'border-transparent font-medium text-[#64748B] hover:text-[#0B162C]' }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {(['All', 'Coming Soon', 'Launched'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-[2px] px-3 py-1.5 text-xs font-medium cursor-pointer ${ statusFilter === status ? 'bg-[#0B162C] text-white' : 'bg-white border border-[#CBD5E1] text-[#475569] hover:border-[#0B162C]' }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* Open 2-column typographic category dossiers */}
      <Section tone="light">
        <Container>
          {filtered.length === 0 ? (
            <EmptyState
              tone="light"
              title={
                statusFilter === 'Launched'
                  ? 'No launched products yet'
                  : 'No categories match the current selection'
              }
              description={
                statusFilter === 'Launched'
                  ? 'All four QORVENDEL product categories are currently in the planning stage and marked Coming Soon.'
                  : 'Reset the filter controls to inspect all planned product categories.'
              }
              actionLabel="Show all categories"
              onAction={() => {
                setSelectedCategory('all');
                setStatusFilter('All');
              }}
            />
          ) : (
            <div className="grid gap-x-14 gap-y-16 md:grid-cols-2">
              {filtered.map((category, idx) => (
                <Reveal key={category.id} delay={idx * 0.04}>
                  <article
                    id={category.id}
                    className="flex h-full flex-col justify-between border-t-2 border-[#0B162C] pt-7 scroll-mt-24"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-[#036988] tabular-nums">
                          {category.code} · {category.scope}
                        </span>
                        <StatusBadge label="Coming soon" variant="coming-soon" tone="light" />
                      </div>

                      <h2 className="mt-5 text-2xl font-semibold tracking-[-0.02em] text-[#0B162C] sm:text-3xl">
                        {category.name}
                      </h2>
                      <p className="mt-4 text-[15px] leading-[1.78] text-[#334155]">
                        {category.description}
                      </p>

                      <ul className="mt-6 space-y-2.5 border-t border-[#E2E8F0] pt-5">
                        {category.intendedCapabilities.map((cap) => (
                          <li key={cap} className="flex items-start gap-2.5 text-sm text-[#475569]">
                            <span
                              className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#0284A8]"
                              aria-hidden="true"
                            />
                            <span>{cap}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8 border-t border-[#E2E8F0] pt-4 space-y-3">
                      {/* Discrete 4-stage qualitative readiness indicator (no fabricated percentages) */}
                      <div className="flex items-center justify-between gap-4 text-xs">
                        <span className="text-[#52627A]">{category.alignment}</span>
                        <span className="font-semibold text-[#0B162C] shrink-0">
                          {category.stageLabel}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                        <span className="h-1 rounded-full bg-[#0284A8]" />
                        <span className="h-1 rounded-full bg-[#E2E8F0]" />
                        <span className="h-1 rounded-full bg-[#E2E8F0]" />
                        <span className="h-1 rounded-full bg-[#E2E8F0]" />
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </Container>
      </Section>

      {/* Open Pre-Release Standards band */}
      <Section tone="surface" className="border-t border-[#E2E8F0]">
        <Container>
          <Reveal className="max-w-2xl">
            <SectionEyebrow code="Standards" label="Pre-Release Criteria" tone="light" />
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.022em] text-[#0B162C]">
              Standards every future product must meet before release.
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {READINESS_CRITERIA.map((item) => (
              <div key={item.title} className="border-t border-[#CBD5E1] pt-5">
                <span className="text-xs font-semibold text-[#036988] tabular-nums">
                  {item.index}
                </span>
                <h3 className="mt-3 text-base font-semibold text-[#0B162C]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">{item.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between border-t border-[#CBD5E1] pt-8">
            <p className="text-sm text-[#475569]">
              Review our four focused service areas or get in touch via Contact.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button to="/services" variant="secondary" tone="light">
                View services
              </Button>
              <Button to="/contact" variant="primary" tone="light">
                Contact us
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
