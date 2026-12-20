import { ArrowRight } from 'lucide-react';
import { BRAND, CORE_VALUES } from '../data/brand';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageHero } from '../components/ui/PageHero';
import { Section, SectionEyebrow } from '../components/ui/Section';
import { Container } from '../components/ui/Container';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ParallaxImage, Reveal } from '../components/ui/Reveal';
import { Button } from '../components/ui/Button';

const PLANNING_PHASES = [
  {
    phase: 'Phase 01',
    title: 'Foundation & Identity',
    status: 'In progress',
    description:
      'Establishing brand identity, governance principles, transparent communications, and foundational web presence.',
  },
  {
    phase: 'Phase 02',
    title: 'Service Track Readiness',
    status: 'Planned',
    description:
      'Refining structured delivery workflows across Client Projects, Web Development, Mobile App Development, and AI Integration.',
  },
  {
    phase: 'Phase 03',
    title: 'Product Blueprinting',
    status: 'Planned',
    description:
      'Defining architectural standards, security models, and usability criteria for future software and platform categories.',
  },
  {
    phase: 'Phase 04',
    title: 'Multi-Division Evaluation',
    status: 'Long-term',
    description:
      'Evaluating organizational maturity before operationalizing any of the eight planned technology divisions globally.',
  },
] as const;

export function AboutPage() {
  usePageMeta({
    title: 'About Us',
    description:
      'Learn about QORVENDEL, a proposed global technology company, our vision, mission, planning phases, corporate governance, and six core values.',
  });

  return (
    <>
      <PageHero
        code="About"
        eyebrow="Corporate Profile"
        title="Built on clarity, discipline, and long-term ambition."
        description="QORVENDEL is a proposed global technology corporation focused on unifying intelligent software, modern digital solutions, and enduring technical standards."
        meta={[
          { label: 'Entity classification', value: 'Proposed corporation' },
          { label: 'Corporate focus', value: 'Engineering & platforms' },
          { label: 'Current phase', value: 'Foundation & identity' },
        ]}
      />

      {/* Company Overview + Clean Photograph Split */}
      <Section tone="light">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            <Reveal className="lg:col-span-6 space-y-6">
              <SectionEyebrow code="01" label="Company Overview" tone="light" />
              <h2 className="text-3xl font-semibold leading-[1.18] tracking-[-0.022em] text-[#0B162C]">
                {BRAND.positioning}
              </h2>
              <div className="space-y-4 text-[1.03rem] leading-[1.8] text-[#334155]">
                <p>
                  QORVENDEL was conceived as an integrated technology company — bringing software
                  engineering, artificial intelligence, digital product creation, cloud
                  architecture, cybersecurity, automation, research, and systems integration under
                  one coherent identity.
                </p>
                <p>
                  Rather than presenting speculative claims as accomplished milestones, we
                  distinguish clearly between what is planned and what is operational. Every
                  initiative is grounded in sound architecture, security hygiene, and real utility.
                </p>
              </div>

              <div className="grid gap-6 border-t border-[#E2E8F0] pt-6 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-[#52627A]">Brand</p>
                  <p className="mt-1 text-sm font-semibold text-[#0B162C]">{BRAND.name}</p>
                </div>
                <div>
                  <p className="text-xs text-[#52627A]">Tagline</p>
                  <p className="mt-1 text-sm font-semibold text-[#0B162C]">{BRAND.tagline}</p>
                </div>
                <div>
                  <p className="text-xs text-[#52627A]">Status</p>
                  <p className="mt-1 text-sm font-semibold text-[#0B162C]">Proposed / Planning</p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-6">
              <ParallaxImage
                src="/images/hero-infinity.jpg"
                alt="Abstract anodized titanium and optical glass continuous infinity ribbon"
                distance={16}
                className="aspect-[16/10] w-full rounded-[2px]"
                imgClassName="object-right"
              />
              <p className="mt-3 text-xs text-[#52627A]">
                Unified engineering standards connecting future divisions and digital systems.
              </p>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* Vision & Mission — Open 2-column typography divided by a hairline */}
      <Section id="vision-mission" tone="surface" className="border-t border-[#E2E8F0] scroll-mt-20">
        <Container>
          <SectionEyebrow code="02" label="Direction & Purpose" tone="light" />
          <div className="mt-10 grid gap-12 border-t border-[#CBD5E1] pt-10 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <p className="text-xs font-semibold text-[#036988]">Vision</p>
              <h2 className="mt-4 text-2xl font-semibold leading-[1.25] tracking-[-0.02em] text-[#0B162C] sm:text-3xl">
                To build a trusted, globally relevant technology corporation shaping durable systems
                for the next era.
              </h2>
              <p className="mt-5 text-[15px] leading-[1.8] text-[#475569]">
                We envision a future where intelligent software, resilient infrastructure, and
                thoughtful digital design work seamlessly together — reducing complexity, elevating
                security, and enabling organizations across a connected world to operate with
                confidence.
              </p>
            </Reveal>

            <Reveal delay={0.06} className="lg:border-l lg:border-[#CBD5E1] lg:pl-16">
              <p className="text-xs font-semibold text-[#036988]">Mission</p>
              <h2 className="mt-4 text-2xl font-semibold leading-[1.25] tracking-[-0.02em] text-[#0B162C] sm:text-3xl">
                To engineer innovative digital solutions, intelligent software, and future-ready
                foundations with integrity.
              </h2>
              <p className="mt-5 text-[15px] leading-[1.8] text-[#475569]">
                Our mission is to approach every planned division, service track, and product
                roadmap with architectural rigor — prioritizing accessibility, security by design,
                honest communication, and long-term maintainability.
              </p>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* Qualitative Planning Horizon */}
      <Section tone="light" className="border-t border-[#E2E8F0]">
        <Container>
          <Reveal className="max-w-2xl">
            <SectionEyebrow code="03" label="Planning Horizon" tone="light" />
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.022em] text-[#0B162C] sm:text-4xl">
              A phased progression, without speculative timelines.
            </h2>
          </Reveal>

          <div className="relative mt-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Connected horizontal track axis on desktop */}
            <div
              className="pointer-events-none hidden lg:block absolute inset-x-0 top-[7px] h-px bg-[#CBD5E1]"
              aria-hidden="true"
            />
            {PLANNING_PHASES.map((item, idx) => (
              <Reveal key={item.phase} delay={idx * 0.04} className="relative">
                <div className="flex items-center gap-3 mb-5">
                  <span
                    className={`relative z-10 h-3.5 w-3.5 rounded-full border-2 ${ idx === 0 ? 'border-[#0284A8] bg-[#0284A8]' : 'border-[#94A3B8] bg-white' }`}
                    aria-hidden="true"
                  />
                  <span className="lg:hidden h-px flex-1 bg-[#CBD5E1]" aria-hidden="true" />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#036988] tabular-nums">
                    {item.phase}
                  </span>
                  <StatusBadge
                    label={item.status}
                    variant={idx === 0 ? 'proposed' : 'planned'}
                    tone="light"
                  />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[#0B162C]">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                  {item.description}
                </p>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* Corporate Governance */}
      <Section id="governance" tone="dark" className="scroll-mt-20">
        <Container>
          <SectionEyebrow code="04" label="Corporate Governance" tone="dark" />
          <div className="mt-10 grid gap-12 border-t border-white/15 pt-10 lg:grid-cols-12 lg:items-center">
            <Reveal className="lg:col-span-5">
              <p className="text-xs font-medium text-[#94A3B8] mb-5">
                Stewardship · Corporate Structure
              </p>
              <h2 className="text-3xl font-semibold tracking-[-0.025em] text-white sm:text-4xl">
                {BRAND.name}
              </h2>
              <p className="mt-2 text-sm font-medium text-[#4FD4F5]">
                Engineering &amp; Governance Standards
              </p>
              <p className="mt-1 text-xs text-[#94A3B8]">{BRAND.name} (Proposed)</p>
            </Reveal>

            <Reveal delay={0.06} className="lg:col-span-7 space-y-4 text-[1.03rem] leading-[1.8] text-[#CBD5E1]">
              <p>
                QORVENDEL is structured around disciplined strategic planning, unified brand
                architecture, and a coherent multi-division blueprint. Every planned initiative is
                governed by clear engineering values, focused service tracks, and accountable
                long-term execution.
              </p>
              <p className="text-xs text-[#94A3B8]">
                All divisions, product categories, and research tracks are transparently communicated
                as planned corporate concepts prior to commercial launch.
              </p>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* Core Values — Clean typographic columns */}
      <Section id="values" tone="light" className="scroll-mt-20">
        <Container>
          <Reveal className="max-w-2xl">
            <SectionEyebrow code="05" label="Core Values" tone="light" />
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.022em] text-[#0B162C] sm:text-4xl">
              Six values that define how QORVENDEL plans and builds.
            </h2>
          </Reveal>

          <div className="mt-14 grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_VALUES.map((val, idx) => (
              <Reveal key={val.name} delay={(idx % 3) * 0.04}>
                <div className="border-t border-[#CBD5E1] pt-6">
                  <span className="text-xs font-semibold text-[#036988] tabular-nums">
                    {val.index}
                  </span>
                  <h3 className="mt-3 text-xl font-semibold tracking-[-0.015em] text-[#0B162C]">
                    {val.name}
                  </h3>
                  <p className="mt-2.5 text-sm leading-[1.7] text-[#475569]">{val.summary}</p>
                  <p className="mt-4 text-xs font-semibold text-[#0B162C]">{val.principle}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-[#E2E8F0] pt-8">
            <p className="text-sm text-[#475569]">
              Explore how these values shape our eight planned technology divisions.
            </p>
            <Button to="/divisions" variant="primary" tone="light">
              View planned divisions
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
}
