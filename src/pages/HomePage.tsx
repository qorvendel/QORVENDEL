import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  BRAND,
  CORE_VALUES,
  DIVISIONS,
  PRODUCT_CATEGORIES,
  SERVICES,
} from '../data/brand';
import { MOTION_DURATION, MOTION_EASE, MOTION_TRANSITION } from '../lib/motion';
import { usePageMeta } from '../hooks/usePageMeta';
import { Container } from '../components/ui/Container';
import { Section, SectionEyebrow } from '../components/ui/Section';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Button } from '../components/ui/Button';
import { ParallaxImage, Reveal, TextReveal } from '../components/ui/Reveal';
import { EnterpriseArchitectureMap } from '../components/visuals/EnterpriseArchitectureMap';

export function HomePage() {
  const [activeServiceId, setActiveServiceId] = useState<string>(SERVICES[0].id);
  const prefersReduced = useReducedMotion();

  usePageMeta({
    title: 'QORVENDEL — Powering the Next Era',
    description:
      'QORVENDEL is a proposed global technology company engineering innovative digital solutions, intelligent software, and next-generation technologies.',
  });

  const selectedService = SERVICES.find((s) => s.id === activeServiceId) ?? SERVICES[0];

  return (
    <>
      {/* 1. HERO — Cinematic corporate headquarters with hybrid glass layering */}
      <section className="relative overflow-hidden bg-[#071124] text-white">
        {/* Background image layer (original HQ asset; framed at top on mobile, full-bleed on tablet, offset right on desktop so left text clears Q emblem & signage) */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0.85, scale: 1.025 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: MOTION_DURATION.heroBg, ease: MOTION_EASE.out }}
          className="pointer-events-none absolute inset-x-0 top-0 h-[42%] sm:inset-0 sm:h-full lg:left-[12%] lg:w-[88%]"
          aria-hidden="true"
        >
          <img
            src="/images/qorvendel-hero-banner.jpg"
            alt="QORVENDEL corporate headquarters — architectural campus concept"
            fetchPriority="high"
            decoding="async"
            loading="eager"
            sizes="100vw"
            draggable={false}
            className="h-full w-full object-cover object-[center_35%] sm:object-[center_20%] lg:object-[88%_center]"
          />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#071124] via-[#071124]/75 to-transparent sm:hidden" />
        </motion.div>

        {/* Seamless left-side dark gradient behind text for readability while keeping signage, flag & architecture crisp */}
        <div
          className="pointer-events-none absolute inset-0 hidden sm:block sm:bg-gradient-to-r sm:from-[#071124]/84 sm:via-[#071124]/40 sm:via-48% sm:to-transparent lg:bg-[linear-gradient(90deg,#071124_0%,#071124_17%,rgba(7,17,36,0.88)_27%,rgba(7,17,36,0.42)_39%,rgba(7,17,36,0)_53%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 hidden sm:block sm:bg-[radial-gradient(ellipse_60%_55%_at_18%_68%,rgba(7,17,36,0.55)_0%,rgba(7,17,36,0.2)_50%,transparent_80%)] lg:hidden"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071124]/45 via-transparent via-40% to-[#071124]/15"
          aria-hidden="true"
        />

        <div className="relative z-[2] mx-auto flex min-h-[min(860px,calc(100svh-76px))] max-w-[1400px] flex-col justify-between px-5 sm:px-8 lg:px-10">
          <div className="flex flex-1 items-end pt-56 pb-5 sm:pt-48 sm:pb-7 lg:items-center lg:py-16">
            <div className="max-w-[460px] lg:max-w-[400px] xl:max-w-[430px]">
              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: MOTION_DURATION.reveal, delay: 0.06, ease: MOTION_EASE.out }}
                className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E2E8F0]"
              >
                <span className="h-[2px] w-7 bg-[#22D3EE]" aria-hidden="true" />
                {BRAND.companyType}
              </motion.p>

              <motion.h1
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: MOTION_DURATION.section, delay: 0.14, ease: MOTION_EASE.out }}
                className="mt-4 text-[1.95rem] font-semibold leading-[1.08] tracking-[-0.032em] text-white sm:mt-5 sm:text-[2.6rem] lg:text-[2.85rem] xl:text-[3.1rem]"
              >
                Engineering the Future. Powering the{' '}
                <span className="text-[#22D3EE]">Next Era.</span>
              </motion.h1>

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: MOTION_DURATION.reveal, delay: 0.22, ease: MOTION_EASE.out }}
                className="mt-4 max-w-[38ch] text-[0.925rem] font-normal leading-[1.68] text-[#DCE6F2] sm:mt-5 sm:text-[1rem] sm:leading-[1.72]"
              >
                {BRAND.heroSupporting}
              </motion.p>

              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: MOTION_DURATION.reveal, delay: 0.3, ease: MOTION_EASE.out }}
                className="mt-6 flex flex-wrap items-center gap-3 sm:mt-7 sm:gap-3.5"
              >
                <Button to="/divisions" variant="primary" tone="dark" className="min-w-[172px]">
                  Explore divisions
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Button>
                <Button to="/about" variant="secondary" tone="dark" className="min-w-[172px]">
                  About QORVENDEL
                </Button>
              </motion.div>
            </div>
          </div>

          {/* Frosted glass baseline bar */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: MOTION_DURATION.reveal, delay: 0.36, ease: MOTION_EASE.out }}
            className="relative mb-5 overflow-hidden rounded-[2px] border border-white/[0.12] bg-[linear-gradient(180deg,rgba(12,24,46,0.46)_0%,rgba(9,20,40,0.30)_100%)] px-5 py-4 shadow-[0_10px_30px_rgba(7,17,36,0.20),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-[6px] sm:mb-6 sm:px-6 sm:backdrop-blur-[10px]"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#7DD3E8]/35 to-transparent" aria-hidden="true" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-44 bg-gradient-to-l from-[#C8A96A]/[0.08] to-transparent" aria-hidden="true" />
            <div className="pointer-events-none absolute -left-10 top-0 h-full w-28 bg-gradient-to-r from-[#4FD4F5]/[0.05] to-transparent" aria-hidden="true" />
            <div className="relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-[12px] leading-[1.6] text-[#DCE8F2]">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 sm:gap-x-7">
                <span className="font-medium text-[#EDF4FA]">Proposed global technology corporation</span>
                <span className="hidden sm:inline text-white/20" aria-hidden="true">•</span>
                <span>8 planned divisions</span>
                <span className="hidden md:inline text-white/20" aria-hidden="true">•</span>
                <span className="hidden md:inline">4 focused services</span>
              </div>
              <a
                href="#introduction"
                className="group inline-flex items-center gap-2.5 self-start font-medium text-[#F3F8FC] transition-colors duration-200 hover:text-[#8AD8EA] sm:self-auto"
              >
                <span>Scroll to overview</span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] transition-colors duration-200 group-hover:border-[#7DD3E8]/35 group-hover:bg-white/[0.08]">
                  <ArrowRight className="h-3.5 w-3.5 rotate-90 transition-transform duration-200 group-hover:translate-y-0.5" aria-hidden="true" />
                </span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* Subtle transition (keeps building image visible; no white fog) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 sm:h-28 bg-gradient-to-b from-transparent to-[#071124]/30" aria-hidden="true" />
      </section>

      {/* 2. COMPANY INTRODUCTION — Premium editorial introduction */}
      <div className="relative bg-white" aria-hidden="true">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#CBD5E1] to-transparent" />
      </div>
      <Section id="introduction" tone="light" className="!pt-14 sm:!pt-16 lg:!pt-20 !pb-20 sm:!pb-24 lg:!pb-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-14 xl:gap-20">
            <Reveal className="lg:col-span-5">
              <SectionEyebrow code="01" label="Company Introduction" tone="light" />
              <h2 className="mt-6 max-w-[620px] text-[2rem] font-semibold leading-[1.16] tracking-[-0.03em] text-[#0B162C] sm:text-[2.45rem] lg:text-[2.85rem] [text-wrap:balance]">
                A disciplined blueprint for a global technology corporation.
              </h2>

              <div className="mt-10 border-l border-[#D7DFEA] pl-5 sm:pl-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
                  Corporate Mandate
                </p>
                <p className="mt-3 font-[var(--font-display)] text-[1.35rem] font-semibold tracking-[-0.02em] text-[#0B162C]">
                  {BRAND.name}
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <span className="h-px w-8 bg-gradient-to-r from-[#0284A8] to-[#C8A96A]" aria-hidden="true" />
                  <p className="text-sm leading-relaxed text-[#5B6B80]">
                    Engineering-led global technology vision
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-7 lg:pt-1">
              <div className="max-w-[700px] space-y-6">
                <p className="text-[1.0625rem] leading-[1.9] text-[#334155] sm:text-[1.125rem]">
                  <strong className="font-semibold text-[#0B162C]">{BRAND.name}</strong> is a
                  proposed global technology company positioned to unify software engineering,
                  applied artificial intelligence, digital product development, resilient
                  infrastructure, and long-horizon research under one coherent standard.
                </p>
                <p className="text-[15px] leading-[1.9] text-[#52627A] sm:text-[1rem]">
                  Every planned division, upcoming product category, exploratory research
                  direction, and future career track is clearly distinguished from our four
                  focused service tracks — with no fabricated milestones, customers, or metrics.
                </p>
              </div>

              <div className="mt-10 grid gap-4 sm:grid-cols-3 sm:gap-5">
                <div className="group relative border border-[#E6EAF0] bg-[#FCFDFE] px-5 py-5 hover:border-[#D7E2EC] hover:bg-white">
                  <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#C8A96A]/70 via-[#C8A96A]/20 to-transparent" aria-hidden="true" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">Corporate status</p>
                  <p className="mt-4 font-[var(--font-display)] text-[1.6rem] font-semibold leading-none tracking-[-0.03em] text-[#0B162C]">
                    Proposed
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#64748B]">Planning-phase company</p>
                </div>

                <div className="group relative border border-[#E6EAF0] bg-[#FCFDFE] px-5 py-5 hover:border-[#D7E2EC] hover:bg-white">
                  <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#0284A8]/70 via-[#0284A8]/20 to-transparent" aria-hidden="true" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">Technology divisions</p>
                  <p className="mt-4 flex items-end gap-2 font-[var(--font-display)] text-[1.6rem] font-semibold leading-none tracking-[-0.03em] text-[#0B162C] tabular-nums">
                    <span>8</span>
                    <span className="pb-0.5 text-[0.72em] font-medium tracking-normal text-[#52627A]">planned</span>
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#64748B]">Long-term initiatives</p>
                </div>

                <div className="group relative border border-[#E6EAF0] bg-[#FCFDFE] px-5 py-5 hover:border-[#D7E2EC] hover:bg-white">
                  <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#0284A8]/70 via-[#0284A8]/20 to-transparent" aria-hidden="true" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">Service tracks</p>
                  <p className="mt-4 flex items-end gap-2 font-[var(--font-display)] text-[1.6rem] font-semibold leading-none tracking-[-0.03em] text-[#0B162C] tabular-nums">
                    <span>4</span>
                    <span className="pb-0.5 text-[0.72em] font-medium tracking-normal text-[#52627A]">focused</span>
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#64748B]">Defined delivery scope</p>
                </div>
              </div>

              <div className="mt-10 flex items-center gap-5">
                <span className="hidden h-px w-10 shrink-0 bg-gradient-to-r from-[#C8A96A]/70 to-transparent sm:block" aria-hidden="true" />
                <Button to="/about" variant="ghost" tone="light" className="group">
                  <span className="border-b border-[#CBD5E1] pb-0.5 group-hover:border-[#0284A8] group-hover:text-[#0B162C]">
                    Read the company overview
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* 3. TECHNOLOGY DIVISIONS */}
      <Section id="divisions" tone="surface" className="border-t border-[#E2E8F0]">
        <Container>
          <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <Reveal className="max-w-2xl">
              <SectionEyebrow code="02" label="Technology Divisions" tone="light" />
              <h2 className="mt-5 text-3xl font-semibold leading-[1.18] tracking-[-0.022em] text-[#0B162C] sm:text-4xl">
                Eight planned divisions connected around a shared core.
              </h2>
            </Reveal>

            <Reveal delay={0.06} className="flex flex-col items-start gap-3 lg:items-end">
              <StatusBadge label="Planned — not currently operational" variant="planned" tone="light" />
              <Button to="/divisions" variant="ghost" tone="light">
                Explore all divisions
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Reveal>
          </div>

          <EnterpriseArchitectureMap initialSelectedId="ai" compact />

          <div className="mt-14 grid gap-x-12 border-t border-[#CBD5E1]/80 sm:grid-cols-2">
            {DIVISIONS.map((div) => (
              <Link
                key={div.id}
                to={`/divisions#${div.id}`}
                className="group flex items-baseline justify-between gap-6 border-b border-[#CBD5E1]/80 py-5 hover:border-[#0284A8]"
              >
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-[#0B162C] group-hover:text-[#036988]">
                    {div.name}
                  </p>
                  <p className="mt-0.5 text-sm text-[#475569]">{div.domain}</p>
                </div>
                <span className="shrink-0 text-xs font-medium text-[#52627A] tabular-nums">
                  {div.code}
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* 4. FULL-BLEED EDITORIAL PAUSE */}
      <section className="relative overflow-hidden bg-[#071124] py-20 sm:py-28">
        <ParallaxImage
          src="/images/hero-infinity.jpg"
          alt=""
          className="!absolute inset-0 pointer-events-none opacity-30"
          imgClassName="object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-[#071124]/60" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-0 liquid-highlight opacity-40" aria-hidden="true" />
        <Container className="relative">
          <Reveal className="max-w-3xl glass-frost-dark glass-layered rounded-[2px] p-8 sm:p-10">
            <p className="text-xs font-semibold text-[#7DD3E8]">Guiding principle</p>
            <TextReveal delay={0.05}>
              <h2 className="mt-4 text-3xl font-semibold leading-[1.2] tracking-[-0.022em] text-white sm:text-4xl lg:text-[2.75rem]">
                Architecture before scale. Transparency before claims.
              </h2>
            </TextReveal>
            <p className="mt-5 max-w-2xl text-[1.0625rem] leading-[1.75] text-[#CBD5E1]">
              Enduring technology companies earn trust through disciplined engineering, clear
              governance, and honest communication about what is built today versus planned next.
            </p>
          </Reveal>
        </Container>
      </section>

      {/* 5. PRODUCTS OVERVIEW */}
      <Section id="products" tone="light">
        <Container>
          <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <Reveal className="max-w-2xl">
              <SectionEyebrow code="03" label="Products Overview" tone="light" />
              <h2 className="mt-5 text-3xl font-semibold leading-[1.18] tracking-[-0.022em] text-[#0B162C] sm:text-4xl">
                Upcoming product categories.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#475569]">
                No commercial products have launched yet. Each category is currently in strategic
                planning and labeled Coming Soon.
              </p>
            </Reveal>

            <Reveal delay={0.06}>
              <Button to="/products" variant="secondary" tone="light">
                View product roadmap
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Reveal>
          </div>

          <div className="border-t border-[#E2E8F0]">
            {PRODUCT_CATEGORIES.map((category, idx) => (
              <Reveal key={category.id} delay={idx * 0.04}>
                <Link
                  to={`/products#${category.id}`}
                  className="group grid gap-4 border-b border-[#E2E8F0] py-8 hover:bg-[#F8FAFC] sm:px-4 md:grid-cols-12 md:items-center md:gap-8"
                >
                  <div className="md:col-span-1 text-xs font-semibold text-[#52627A] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </div>
                  <div className="md:col-span-3">
                    <h3 className="text-xl font-semibold tracking-[-0.015em] text-[#0B162C] group-hover:text-[#036988]">
                      {category.name}
                    </h3>
                  </div>
                  <div className="md:col-span-5 text-sm leading-relaxed text-[#475569]">
                    {category.description}
                  </div>
                  <div className="md:col-span-3 flex items-center justify-between gap-4 md:justify-end">
                    <StatusBadge label="Coming soon" variant="coming-soon" tone="light" />
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#52627A] group-hover:text-[#036988]" />
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* 6. SERVICES */}
      <Section id="services" tone="dark">
        <Container>
          <div className="mb-14 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <Reveal className="max-w-2xl">
              <SectionEyebrow code="04" label="Services Overview" tone="dark" />
              <h2 className="mt-5 text-3xl font-semibold leading-[1.18] tracking-[-0.022em] text-white sm:text-4xl">
                Four focused engineering services.
              </h2>
            </Reveal>

            <Reveal delay={0.06}>
              <Button to="/services" variant="ghost" tone="dark">
                View full service scope
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Reveal>
          </div>

          <div className="grid gap-12 lg:grid-cols-12">
            <div className="border-t border-white/15 lg:col-span-5">
              {SERVICES.map((service, idx) => {
                const active = service.id === activeServiceId;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => setActiveServiceId(service.id)}
                    className={`flex w-full items-center justify-between gap-4 border-b border-white/15 py-6 text-left transition-colors duration-200 cursor-pointer ${ active ? 'text-white' : 'text-[#94A3B8] hover:text-white' }`}
                  >
                    <span className="flex items-baseline gap-5">
                      <span
                        className={`text-xs font-semibold tabular-nums transition-colors duration-200 ${ active ? 'text-[#4FD4F5]' : 'text-[#94A3B8]' }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-[var(--font-display)] text-xl font-semibold">
                        {service.name}
                      </span>
                    </span>
                    <ArrowRight
                      className={`h-4 w-4 shrink-0 transition-all duration-200 ${ active ? 'translate-x-1 text-[#4FD4F5]' : 'text-white/25' }`}
                    />
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedService.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  transition={MOTION_TRANSITION.tabPanel}
                  className="glass-frost-dark glass-layered glass-sheen flex min-h-[420px] flex-col justify-between rounded-[2px] p-7 sm:p-9"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#4FD4F5] tabular-nums">
                      {selectedService.code} · {selectedService.approach.join(' · ')}
                    </p>
                    <h3 className="mt-4 text-2xl font-semibold text-white sm:text-3xl">
                      {selectedService.name}
                    </h3>
                    <p className="mt-4 max-w-2xl text-[1rem] leading-[1.78] text-[#CBD5E1]">
                      {selectedService.overview}
                    </p>

                    <ul className="mt-8 grid gap-3.5 border-t border-white/12 pt-7 sm:grid-cols-2">
                      {selectedService.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-[#E2E8F0]">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#4FD4F5]" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-10 flex flex-wrap items-center gap-4">
                    <Button to={`/services#${selectedService.id}`} variant="primary" tone="dark">
                      Explore {selectedService.name}
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Button>
                    <Button to="/contact" variant="secondary" tone="dark">
                      Contact us
                    </Button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </Container>
      </Section>

      {/* 7. GLOBAL VISION & RESEARCH */}
      <Section id="global-vision" tone="light">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            <Reveal className="lg:col-span-6">
              <ParallaxImage
                src="/images/research-optics.jpg"
                alt="Precision-machined brushed platinum concentric rings and sapphire optical glass"
                className="aspect-[4/3] w-full rounded-[2px]"
              />
              <p className="mt-3 text-xs text-[#52627A]">
                Exploratory discipline before publication — planned QORVENDEL RESEARCH.
              </p>
            </Reveal>

            <Reveal delay={0.08} className="lg:col-span-6 space-y-6">
              <SectionEyebrow code="05" label="Global Vision & Research" tone="light" />
              <h2 className="text-3xl font-semibold leading-[1.18] tracking-[-0.022em] text-[#0B162C] sm:text-4xl">
                Designed for a connected world, informed by disciplined inquiry.
              </h2>
              <p className="text-[1.03rem] leading-[1.8] text-[#334155]">
                Our long-term ambition is to develop interoperable software, intelligent tools, and
                resilient digital systems grounded in verifiable evaluation before global expansion.
                Aligned with the planned <strong className="font-semibold text-[#0B162C]">QORVENDEL RESEARCH</strong>{' '}
                division, exploratory questions are scoped openly with no fabricated papers or
                benchmarks.
              </p>
              <div className="pt-2">
                <Button to="/research" variant="ghost" tone="light">
                  Explore research charter
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>

      {/* 8. COMPANY VALUES */}
      <Section id="values" tone="surface" className="border-t border-[#E2E8F0]">
        <Container>
          <Reveal className="max-w-2xl">
            <SectionEyebrow code="06" label="Company Values" tone="light" />
            <h2 className="mt-5 text-3xl font-semibold leading-[1.18] tracking-[-0.022em] text-[#0B162C] sm:text-4xl">
              Six principles that guide every decision.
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
        </Container>
      </Section>

      {/* 9. CLOSING CALLOUT */}
      <Section tone="light" className="py-20 sm:py-28">
        <Container>
          <Reveal>
            <div className="glass-layered relative grid gap-8 overflow-hidden rounded-[2px] bg-[#0B162C] px-8 py-14 sm:px-14 sm:py-16 lg:grid-cols-12 lg:items-end">
              <div className="pointer-events-none absolute inset-0 liquid-highlight opacity-60" aria-hidden="true"></div>
              <div className="pointer-events-none absolute -top-24 right-0 h-56 w-56 rounded-full bg-[#4FD4F5]/[0.07] blur-3xl" aria-hidden="true"></div>
              <div className="pointer-events-none absolute bottom-0 left-1/3 h-40 w-72 rounded-full bg-[#C8A96A]/[0.06] blur-3xl" aria-hidden="true"></div>
              <div className="relative lg:col-span-8">
                <SectionEyebrow code="07" label="Get in Touch" tone="dark" />
                <h2 className="mt-4 text-3xl font-semibold leading-[1.16] tracking-[-0.022em] text-white sm:text-[2.5rem]">
                  Start a conversation about what comes next.
                </h2>
                <p className="mt-4 max-w-[58ch] text-[15px] leading-[1.72] text-[#CBD5E1]">
                  Reach out for business enquiries or general questions regarding QORVENDEL&apos;s
                  planned direction and four core services.
                </p>
              </div>

              <div className="relative flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
                <Button to="/contact" variant="primary" tone="dark">
                  Contact us
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button to="/careers" variant="secondary" tone="dark">
                  Careers
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </Section>
    </>
  );
}
