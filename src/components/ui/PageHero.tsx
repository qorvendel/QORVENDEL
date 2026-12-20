import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Container } from './Container';
import { StatusBadge, type BadgeVariant } from './StatusBadge';
import { Reveal } from './Reveal';

export interface PageHeroMetaItem {
  label: string;
  value: string;
}

interface PageHeroProps {
  code: string;
  eyebrow: string;
  title: string;
  description: string;
  badgeLabel?: string;
  badgeVariant?: BadgeVariant;
  aside?: React.ReactNode;
  actions?: React.ReactNode;
  meta?: readonly PageHeroMetaItem[];
}

export function PageHero({
  code,
  eyebrow,
  title,
  description,
  badgeLabel,
  badgeVariant = 'proposed',
  aside,
  actions,
  meta,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden bg-[#071124] pt-10 pb-16 sm:pt-12 sm:pb-20 border-b border-white/10">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_80%_0%,rgba(79,212,245,0.10),transparent_70%),radial-gradient(ellipse_35%_40%_at_15%_100%,rgba(200,169,106,0.07),transparent_70%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#C8A96A]/30 to-transparent" aria-hidden="true" />
      <Container className="relative">
        {/* Accessible corporate breadcrumb trail */}
        <nav aria-label="Breadcrumb" className="mb-9">
          <ol className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#A8B8CE]">
            <li>
              <Link to="/" className="hover:text-white">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight className="h-3.5 w-3.5 text-white/30" />
            </li>
            <li aria-current="page" className="font-medium text-white">
              {code}
            </li>
          </ol>
        </nav>

        <div className={`grid gap-12 lg:gap-16 ${aside || meta ? 'lg:grid-cols-12 lg:items-end' : ''}`}>
          <div className={aside || meta ? 'lg:col-span-8' : 'max-w-3xl'}>
            <Reveal>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="text-[12.5px] font-medium text-[#4FD4F5]">{eyebrow}</span>
                {badgeLabel && <StatusBadge label={badgeLabel} variant={badgeVariant} tone="dark" />}
              </div>
              <h1 className="mt-5 text-[2.15rem] font-semibold leading-[1.11] tracking-[-0.03em] text-white sm:text-[2.85rem] lg:text-[3.25rem]">
                {title}
              </h1>
              <p className="mt-6 max-w-[58ch] text-[1.0625rem] leading-[1.7] text-[#CBD5E1]">
                {description}
              </p>
              {actions && <div className="mt-8 flex flex-wrap gap-3.5">{actions}</div>}
            </Reveal>
          </div>

          {aside ? (
            <Reveal delay={0.06} className="lg:col-span-4 lg:justify-self-end w-full">
              {aside}
            </Reveal>
          ) : meta && meta.length > 0 ? (
            <Reveal delay={0.06} className="lg:col-span-4 w-full">
              <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-5 lg:border-t-0 lg:border-l lg:border-white/15 lg:pl-8 lg:pt-0 lg:grid-cols-1">
                {meta.map((item) => (
                  <div key={item.label}>
                    <dt className="text-[11px] text-[#94A3B8]">{item.label}</dt>
                    <dd className="mt-1 text-[13.5px] font-medium text-white">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
