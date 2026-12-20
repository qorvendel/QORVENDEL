import { useEffect, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { SERVICES } from '../data/brand';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageHero } from '../components/ui/PageHero';
import { Section } from '../components/ui/Section';
import { Container } from '../components/ui/Container';
import { Reveal } from '../components/ui/Reveal';
import { Button } from '../components/ui/Button';

export function ServicesPage() {
  const [activeId, setActiveId] = useState<string>(SERVICES[0].id);

  usePageMeta({
    title: 'Services',
    description:
      'QORVENDEL focuses strictly on four core services: Client Projects, Web Development, Mobile App Development, and AI Integration.',
  });

  // Scroll-spy keeps the sticky directory rail synced with reading position
  useEffect(() => {
    const sections = SERVICES.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: 0 },
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <PageHero
        code="Services"
        eyebrow="Core Service Scope"
        title="Four focused capabilities. Engineered with discipline."
        description="QORVENDEL concentrates exclusively on four defined service tracks: Client Projects, Web Development, Mobile App Development, and AI Integration."
        badgeLabel="Focused 4-service scope"
        badgeVariant="info"
        meta={[
          { label: 'Service offerings', value: 'Strictly 4 core tracks' },
          { label: 'Engagement structure', value: 'Milestone-based delivery' },
          { label: 'Enquiries', value: 'Via Contact page or email' },
        ]}
      />

      <Section tone="light">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Scroll-spy sticky directory rail */}
            <aside className="lg:col-span-3 lg:sticky lg:top-28 lg:self-start space-y-5">
              <p className="text-xs font-semibold text-[#52627A]">Service directory</p>
              <nav aria-label="Services index" className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
                {SERVICES.map((srv, idx) => {
                  const isActive = activeId === srv.id;
                  return (
                    <a
                      key={srv.id}
                      href={`#${srv.id}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`flex items-center justify-between border-l-2 py-3.5 pl-3.5 text-sm ${ isActive ? 'border-l-[#0284A8] font-semibold text-[#0B162C]' : 'border-l-transparent font-medium text-[#52627A] hover:text-[#0B162C]' }`}
                    >
                      <span>{srv.name}</span>
                      <span
                        className={`text-xs tabular-nums ${ isActive ? 'text-[#036988]' : 'text-[#52627A]' }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </a>
                  );
                })}
              </nav>
              <p className="text-xs leading-relaxed text-[#52627A]">
                Deliberately limited to four defined service tracks rather than speculative
                consulting categories.
              </p>
            </aside>

            {/* Open editorial service dossiers */}
            <div className="lg:col-span-9 divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
              {SERVICES.map((service, idx) => (
                <Reveal key={service.id} delay={idx * 0.04}>
                  <article
                    id={service.id}
                    className="py-14 first:pt-2 scroll-mt-28 space-y-7"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-[#036988] tabular-nums">
                        {service.code} · Core service
                      </span>
                    </div>

                    <div className="max-w-[65ch]">
                      <h2 className="text-3xl font-semibold tracking-[-0.022em] text-[#0B162C]">
                        {service.name}
                      </h2>
                      <p className="mt-4 text-[1.03rem] leading-[1.8] text-[#334155]">
                        {service.overview}
                      </p>
                    </div>

                    {/* Clean 4-step delivery flow */}
                    <div className="grid gap-3 border-t border-[#E2E8F0] pt-6 sm:grid-cols-4">
                      {service.approach.map((step, sIdx) => (
                        <div key={step} className="space-y-1">
                          <span className="text-[11px] font-semibold text-[#036988] tabular-nums">
                            {String(sIdx + 1).padStart(2, '0')}
                          </span>
                          <p className="text-sm font-semibold text-[#0B162C]">{step}</p>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-[#E2E8F0] pt-6">
                      <p className="text-xs font-semibold text-[#0B162C]">Planned deliverables</p>
                      <ul className="mt-4 grid gap-3.5 sm:grid-cols-2">
                        {service.deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 text-sm text-[#475569]">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0284A8]" aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2">
                      <Button to="/contact" variant="ghost" tone="light" className="editorial-link">
                        Discuss {service.name}
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      <Section tone="surface" className="border-t border-[#E2E8F0]">
        <Container className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-[#0B162C]">
              Discuss Client Projects, Web, Mobile, or AI Integration.
            </h2>
            <p className="mt-1.5 text-sm text-[#475569]">
              Reach our team through the Contact page or direct email.
            </p>
          </div>
          <Button to="/contact" variant="primary" tone="light">
            Contact QORVENDEL
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Container>
      </Section>
    </>
  );
}
