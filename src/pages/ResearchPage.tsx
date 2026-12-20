import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { MOTION_TRANSITION } from '../lib/motion';
import { RESEARCH_TRACKS, type ResearchTrack } from '../data/brand';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageHero } from '../components/ui/PageHero';
import { Section, SectionEyebrow } from '../components/ui/Section';
import { Container } from '../components/ui/Container';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState } from '../components/ui/FeedbackStates';
import { ParallaxImage, Reveal } from '../components/ui/Reveal';
import { Button } from '../components/ui/Button';

const RESEARCH_CATEGORIES: readonly ('All' | ResearchTrack['category'] | 'Published Papers')[] = [
  'All',
  'AI Systems',
  'Software Foundations',
  'Security & Trust',
  'Automation',
  'Published Papers',
];

export function ResearchPage() {
  const [selected, setSelected] = useState<(typeof RESEARCH_CATEGORIES)[number]>('All');
  const [openTrackId, setOpenTrackId] = useState<string>(RESEARCH_TRACKS[0].id);
  const prefersReduced = useReducedMotion();

  usePageMeta({
    title: 'Research',
    description:
      'Exploratory research directions aligned with the planned QORVENDEL RESEARCH division. Transparently presented with no fabricated papers or benchmarks.',
  });

  const tracks = useMemo(() => {
    if (selected === 'All') return RESEARCH_TRACKS;
    if (selected === 'Published Papers') return [];
    return RESEARCH_TRACKS.filter((t) => t.category === selected);
  }, [selected]);

  return (
    <>
      <PageHero
        code="Research"
        eyebrow="QORVENDEL RESEARCH (Planned)"
        title="Long-horizon technical inquiry before commercialization."
        description="Aligned with the planned QORVENDEL RESEARCH division, these exploratory tracks frame engineering questions we intend to examine carefully — with no fabricated publications, patents, or benchmark claims."
        badgeLabel="Exploratory — planned R&D"
        badgeVariant="exploratory"
        meta={[
          { label: 'Exploratory themes', value: '4 planned directions' },
          { label: 'Published papers', value: 'None published yet' },
          { label: 'Current phase', value: 'Problem framing' },
        ]}
      />

      {/* Clean 50/50 Photo + Charter Split */}
      <Section tone="light">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            <Reveal className="lg:col-span-6">
              <ParallaxImage
                src="/images/research-optics.jpg"
                alt="Precision-machined concentric platinum rings and sapphire optical glass"
                distance={16}
                className="aspect-[4/3] w-full rounded-[2px]"
              />
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-6 space-y-6">
              <SectionEyebrow code="01" label="Research Mandate" tone="light" />
              <h2 className="text-3xl font-semibold leading-[1.18] tracking-[-0.022em] text-[#0B162C]">
                Rigorous evaluation before publication.
              </h2>
              <p className="text-[1.03rem] leading-[1.8] text-[#334155]">
                QORVENDEL RESEARCH is planned as an internal R&amp;D function examining
                reliability, composability, security defaults, and safe automation. Findings will
                only be published once concrete work is completed and verifiable.
              </p>

              <div className="grid gap-6 border-t border-[#E2E8F0] pt-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-[#52627A]">Publications status</p>
                  <p className="mt-1 text-sm font-semibold text-[#0B162C]">None published yet</p>
                </div>
                <div>
                  <p className="text-xs text-[#52627A]">Current stage</p>
                  <p className="mt-1 text-sm font-semibold text-[#0B162C]">Problem framing &amp; scoping</p>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* Exploratory Track Accordion */}
      <Section tone="surface" className="border-t border-[#E2E8F0]">
        <Container>
          <div className="flex flex-col gap-6 border-b border-[#CBD5E1] pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <SectionEyebrow code="02" label="Exploratory Directions" tone="light" />
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.022em] text-[#0B162C]">
                Planned research themes under consideration.
              </h2>
            </div>

            <div className="flex flex-wrap gap-5" role="tablist" aria-label="Filter research tracks">
              {RESEARCH_CATEGORIES.map((cat) => {
                const active = selected === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelected(cat)}
                    className={`border-b-2 pb-1.5 text-sm cursor-pointer ${ active ? 'border-[#0B162C] font-semibold text-[#0B162C]' : 'border-transparent font-medium text-[#52627A] hover:text-[#0B162C]' }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8">
            {tracks.length === 0 ? (
              <EmptyState
                tone="light"
                title="No published papers yet"
                description="QORVENDEL RESEARCH is currently a planned division in its framing phase. We do not publish placeholder papers or fabricated research claims."
                actionLabel="View exploratory tracks"
                onAction={() => setSelected('All')}
              />
            ) : (
              <div className="divide-y divide-[#CBD5E1] border-b border-[#CBD5E1]">
                {tracks.map((track) => {
                  const isOpen = openTrackId === track.id || tracks.length === 1;
                  return (
                    <article key={track.id} id={track.id} className="scroll-mt-28">
                      <button
                        type="button"
                        onClick={() => setOpenTrackId(isOpen && tracks.length > 1 ? '' : track.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-6 py-7 text-left cursor-pointer group"
                      >
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-xs font-semibold text-[#036988] tabular-nums">
                              {track.code} · {track.category}
                            </span>
                            <StatusBadge label="Exploratory" variant="exploratory" tone="light" />
                          </div>
                          <h3 className="text-xl font-semibold tracking-[-0.015em] text-[#0B162C] group-hover:text-[#036988] sm:text-2xl">
                            {track.title}
                          </h3>
                        </div>
                        <ChevronDown
                          className={`h-5 w-5 shrink-0 text-[#52627A] transition-transform duration-200 ease-out ${ isOpen ? 'rotate-180 text-[#0B162C]' : '' }`}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                            transition={MOTION_TRANSITION.accordion}
                            className="overflow-hidden"
                          >
                            <div className="pb-8 grid gap-8 lg:grid-cols-12">
                              <div className="lg:col-span-5">
                                <p className="text-xs font-semibold text-[#0B162C]">Scope overview</p>
                                <p className="mt-2.5 text-sm leading-[1.8] text-[#475569]">
                                  {track.summary}
                                </p>
                              </div>
                              <div className="lg:col-span-7">
                                <p className="text-xs font-semibold text-[#0B162C]">Guiding questions</p>
                                <ul className="mt-2.5 space-y-2.5">
                                  {track.guidingQuestions.map((q) => (
                                    <li
                                      key={q}
                                      className="flex items-start gap-2.5 text-sm leading-relaxed text-[#334155]"
                                    >
                                      <span
                                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#0284A8]"
                                        aria-hidden="true"
                                      />
                                      <span>{q}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </Container>
      </Section>

      {/* Clean 4-step Evaluation Loop */}
      <Section tone="light" className="border-t border-[#E2E8F0]">
        <Container>
          <Reveal className="max-w-2xl">
            <SectionEyebrow code="03" label="Evaluation Loop" tone="light" />
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.022em] text-[#0B162C]">
              How future findings will be validated before publication.
            </h2>
          </Reveal>

          <div className="relative mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div
              className="pointer-events-none hidden lg:block absolute inset-x-0 top-[7px] h-px bg-[#CBD5E1]"
              aria-hidden="true"
            />
            {[
              { step: '01', title: 'Frame', desc: 'State clear technical hypotheses, scope boundaries, and failure conditions upfront.' },
              { step: '02', title: 'Model', desc: 'Draft minimal reproducible architectures free of unnecessary complexity.' },
              { step: '03', title: 'Test', desc: 'Evaluate behavior across edge cases, security assumptions, and usability constraints.' },
              { step: '04', title: 'Verify', desc: 'Document verifiable results and honest limitations before sharing externally.' },
            ].map((item, idx) => (
              <div key={item.step} className="relative">
                <div className="flex items-center gap-3 mb-5">
                  <span
                    className={`relative z-10 h-3.5 w-3.5 rounded-full border-2 ${ idx === 0 ? 'border-[#0284A8] bg-[#0284A8]' : 'border-[#94A3B8] bg-white' }`}
                    aria-hidden="true"
                  />
                  <span className="lg:hidden h-px flex-1 bg-[#CBD5E1]" aria-hidden="true" />
                </div>
                <span className="text-xs font-semibold text-[#036988] tabular-nums">
                  {item.step}
                </span>
                <h3 className="mt-2.5 text-lg font-semibold text-[#0B162C]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between border-t border-[#E2E8F0] pt-8">
            <p className="text-sm text-[#475569]">
              Formal hiring has not opened yet — review our Careers outlook and culture.
            </p>
            <Button to="/careers" variant="primary" tone="light">
              Careers outlook
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
}
