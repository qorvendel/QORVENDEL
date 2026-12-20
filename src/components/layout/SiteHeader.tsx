import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import {
  BRAND,
  DIVISIONS,
  NAV_ITEMS,
  PRODUCT_CATEGORIES,
  RESEARCH_TRACKS,
  SERVICES,
} from '../../data/brand';
import { MOTION_EASE, MOTION_TRANSITION } from '../../lib/motion';
import { QorvendelHeaderLogo } from '../brand/QorvendelLogo';
import { StatusBadge, type BadgeVariant } from '../ui/StatusBadge';

type MegaKey = 'about' | 'divisions' | 'products' | 'services' | 'research';

interface MegaItem {
  label: string;
  sub: string;
  to: string;
}

interface MegaConfig {
  key: MegaKey;
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaTo: string;
  badgeLabel: string;
  badgeVariant: BadgeVariant;
  items: MegaItem[];
  columns: 2 | 4;
  governanceNote: string;
}

const MEGA_MENUS: Record<MegaKey, MegaConfig> = {
  about: {
    key: 'about',
    eyebrow: 'Corporate Profile',
    title: 'QORVENDEL in planning.',
    description:
      'A proposed global technology corporation built on transparency, architectural rigor, and engineering discipline.',
    ctaLabel: 'About QORVENDEL',
    ctaTo: '/about',
    badgeLabel: 'Proposed entity',
    badgeVariant: 'proposed',
    columns: 2,
    governanceNote: 'Built on clear corporate governance and honest milestone reporting.',
    items: [
      { label: 'Company Overview', sub: 'Proposed positioning and scope', to: '/about' },
      { label: 'Vision & Mission', sub: 'Long-term direction and purpose', to: '/about#vision-mission' },
      { label: 'Corporate Governance', sub: 'Stewardship and engineering standards', to: '/about#governance' },
      { label: 'Core Values', sub: 'Six guiding corporate principles', to: '/about#values' },
    ],
  },
  divisions: {
    key: 'divisions',
    eyebrow: 'Multi-Division Blueprint',
    title: 'Eight planned technology divisions.',
    description:
      'Structured across Intelligence, Platforms, Infrastructure, and Frontier domains as long-term organizational concepts.',
    ctaLabel: 'Explore all divisions',
    ctaTo: '/divisions',
    badgeLabel: 'Planned — not operational',
    badgeVariant: 'planned',
    columns: 4,
    governanceNote: 'None of the eight divisions are currently operational.',
    items: DIVISIONS.map((d) => ({
      label: d.name,
      sub: d.domain,
      to: `/divisions#${d.id}`,
    })),
  },
  products: {
    key: 'products',
    eyebrow: 'Future Product Roadmap',
    title: 'Four categories in strategic scoping.',
    description:
      'Upcoming software and platform categories prepared for pre-development architecture. No launched products yet.',
    ctaLabel: 'View product roadmap',
    ctaTo: '/products',
    badgeLabel: 'Coming soon',
    badgeVariant: 'coming-soon',
    columns: 2,
    governanceNote: 'No invented products, releases, or customers.',
    items: PRODUCT_CATEGORIES.map((p) => ({
      label: p.name,
      sub: p.scope,
      to: `/products#${p.id}`,
    })),
  },
  services: {
    key: 'services',
    eyebrow: 'Focused Service Mandate',
    title: 'Four defined engineering services.',
    description:
      'QORVENDEL concentrates strictly on four service tracks delivered with structured milestones and clear handoff.',
    ctaLabel: 'View all services',
    ctaTo: '/services',
    badgeLabel: '4-service scope',
    badgeVariant: 'info',
    columns: 2,
    governanceNote: 'Exclusively scoped to these four offerings.',
    items: SERVICES.map((s) => ({
      label: s.name,
      sub: s.shortDescription,
      to: `/services#${s.id}`,
    })),
  },
  research: {
    key: 'research',
    eyebrow: 'QORVENDEL RESEARCH (Planned)',
    title: 'Exploratory technical inquiry.',
    description:
      'Foundational questions guiding future R&D evaluation across AI reliability, composable systems, security, and automation.',
    ctaLabel: 'Explore research',
    ctaTo: '/research',
    badgeLabel: 'Exploratory',
    badgeVariant: 'exploratory',
    columns: 2,
    governanceNote: 'No fabricated papers, patents, or benchmarks.',
    items: RESEARCH_TRACKS.map((r) => ({
      label: r.title,
      sub: r.category,
      to: `/research#${r.id}`,
    })),
  },
};

const PATH_TO_MEGA: Record<string, MegaKey | undefined> = {
  '/about': 'about',
  '/divisions': 'divisions',
  '/products': 'products',
  '/services': 'services',
  '/research': 'research',
};

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMobile, setExpandedMobile] = useState<MegaKey | null>('divisions');
  const [activeMega, setActiveMega] = useState<MegaKey | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  const clearTimers = () => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    openTimerRef.current = null;
    closeTimerRef.current = null;
  };

  const scheduleOpen = (key: MegaKey) => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    if (activeMega === key) return;
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    openTimerRef.current = window.setTimeout(() => setActiveMega(key), 75);
  };

  const scheduleClose = () => {
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setActiveMega(null), 150);
  };

  useEffect(() => {
    setMobileOpen(false);
    setActiveMega(null);
    clearTimers();
  }, [location.pathname, location.hash]);

  useEffect(() => {
    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const bar = progressBarRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateProgress);
    };

    scheduleUpdate();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && document.body) {
      resizeObserver = new ResizeObserver(scheduleUpdate);
      resizeObserver.observe(document.body);
    }

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      resizeObserver?.disconnect();
    };
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMega(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      clearTimers();
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileOpen]);

  const currentMega = activeMega ? MEGA_MENUS[activeMega] : null;

  return (
    <>
      <header
        onMouseLeave={scheduleClose}
        className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.10] bg-[#071124]"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[2px] focus:bg-white focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#071124]"
        >
          Skip to main content
        </a>

        {/* Subtle top hairline accent */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#4FD4F5]/30 to-transparent" aria-hidden="true" />

        <div className="mx-auto flex h-[76px] w-full max-w-[1380px] items-center justify-between gap-6 xl:gap-10 px-5 sm:px-8 lg:px-10">
          <Link
            to="/"
            className="inline-flex items-center shrink-0 focus-visible:outline-[#4FD4F5]"
            aria-label="QORVENDEL Home"
          >
            <QorvendelHeaderLogo />
          </Link>

          <nav aria-label="Primary navigation" className="relative hidden lg:flex h-full items-center gap-0.5 xl:gap-1.5">
            {/* Refined horizontal divider track beneath the main navigation links */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-white/[0.06] via-[#4FD4F5]/30 to-white/[0.06]"
              aria-hidden="true"
            />

            {NAV_ITEMS.map((item) => {
              const megaKey = PATH_TO_MEGA[item.path];
              const isMegaOpen = activeMega === megaKey && Boolean(megaKey);
              return (
                <div
                  key={item.path}
                  onMouseEnter={() => (megaKey ? scheduleOpen(megaKey) : setActiveMega(null))}
                  className="relative h-full"
                >
                  <NavLink
                    to={item.path}
                    end={item.path === '/'}
                    onKeyDown={(e) => {
                      if (megaKey && e.key === 'ArrowDown') {
                        e.preventDefault();
                        setActiveMega(megaKey);
                      }
                    }}
                    aria-expanded={megaKey ? isMegaOpen : undefined}
                    aria-haspopup={megaKey ? 'true' : undefined}
                    className={({ isActive }) =>
                      `group relative inline-flex h-[76px] items-center gap-1.5 px-3 xl:px-3.5 text-[13px] font-medium tracking-[0.01em] whitespace-nowrap transition-colors duration-200 ${
                        isActive || isMegaOpen
                          ? 'text-white'
                          : 'text-[#CBD5E1] hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => {
                      const highlighted = isActive || isMegaOpen;
                      return (
                        <>
                          <span>{item.label}</span>
                          {megaKey && (
                            <ChevronDown
                              className={`hidden xl:inline-block h-3.5 w-3.5 text-[#94A3B8] transition-transform duration-200 ease-out ${
                                isMegaOpen ? 'rotate-180 text-[#4FD4F5]' : 'group-hover:text-[#CBD5E1]'
                              }`}
                              aria-hidden="true"
                            />
                          )}

                          {/* Subtle hover underline beneath each link */}
                          {!highlighted && (
                            <span
                              className="pointer-events-none absolute inset-x-3 xl:inset-x-3.5 bottom-0 h-[1.5px] origin-left scale-x-0 bg-[#4FD4F5]/70 transition-transform duration-200 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100"
                              aria-hidden="true"
                            />
                          )}

                          {/* Smooth animated active-page indicator */}
                          {highlighted && (
                            <motion.span
                              layoutId={prefersReduced ? undefined : 'nav-active-indicator'}
                              transition={{ duration: 0.24, ease: MOTION_EASE.out }}
                              className="pointer-events-none absolute inset-x-3 xl:inset-x-3.5 bottom-0 h-[2px] bg-[#0EA5CF]"
                              aria-hidden="true"
                            />
                          )}
                        </>
                      );
                    }}
                  </NavLink>
                </div>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[2px] border border-white/20 text-white transition-colors duration-200 hover:border-white/50 active:scale-[0.96] lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <AnimatePresence>
          {currentMega && (
            <motion.div
              key={currentMega.key}
              initial={prefersReduced ? false : { opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={MOTION_TRANSITION.dropdown}
              onMouseEnter={() => {
                if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
              }}
              onMouseLeave={scheduleClose}
              className="hidden lg:block absolute inset-x-0 top-[76px] border-b border-[#E6EAF0] bg-white text-[#0F172A] shadow-[0_18px_40px_rgba(7,17,36,0.1)]"
            >
              <div className="mx-auto max-w-[1320px] px-10 xl:px-12 py-11">
                <div className="grid gap-10 lg:grid-cols-12">
                  <div className="lg:col-span-4 flex flex-col justify-between border-r border-[#E2E8F0] pr-8">
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs font-semibold text-[#036988]">{currentMega.eyebrow}</span>
                        <StatusBadge label={currentMega.badgeLabel} variant={currentMega.badgeVariant} tone="light" />
                      </div>
                      <h3 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-[#0B162C]">{currentMega.title}</h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">{currentMega.description}</p>
                    </div>
                    <div className="mt-7 pt-5 border-t border-[#E2E8F0] space-y-2.5">
                      <Link
                        to={currentMega.ctaTo}
                        onClick={() => setActiveMega(null)}
                        className="group inline-flex items-center gap-2 text-sm font-semibold text-[#0B162C] transition-colors duration-200 hover:text-[#036988]"
                      >
                        {currentMega.ctaLabel}
                        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </Link>
                      <p className="text-xs leading-relaxed text-[#52627A]">{currentMega.governanceNote}</p>
                    </div>
                  </div>
                  <div className={`lg:col-span-8 grid gap-x-8 gap-y-2 ${currentMega.columns === 4 ? 'grid-cols-2 xl:grid-cols-4' : 'grid-cols-2'}`}>
                    {currentMega.items.map((sub) => (
                      <Link
                        key={sub.to}
                        to={sub.to}
                        onClick={() => setActiveMega(null)}
                        className="group border-b border-transparent py-3.5 transition-[border-color,padding] duration-200 hover:border-[#0284A8] hover:pl-1"
                      >
                        <p className="text-[14px] font-semibold text-[#0F172A] transition-colors duration-200 group-hover:text-[#036988]">{sub.label}</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#52627A] line-clamp-2">{sub.sub}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* Full-width 2px Scroll Progress Indicator along the bottom edge of the fixed navbar */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-white/[0.06]"
          aria-hidden="true"
        >
          <div
            ref={progressBarRef}
            style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
            className={`h-full w-full bg-[#4FD4F5] ${
              prefersReduced ? '' : 'transition-transform duration-75 ease-out'
            }`}
          />
        </div>
      </header>

      <AnimatePresence>
        {currentMega && (
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: MOTION_EASE.subtle }}
            onClick={() => setActiveMega(null)}
            className="hidden lg:block fixed inset-0 top-[76px] z-40 bg-[#071124]/25"
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-navigation-drawer"
            aria-label="Mobile navigation"
            initial={prefersReduced ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: MOTION_EASE.out }}
            className="fixed inset-x-0 top-[76px] bottom-0 z-[49] flex flex-col justify-between bg-[#071124] px-5 pb-8 pt-4 overflow-y-auto lg:hidden"
          >
            <div className="divide-y divide-white/10 border-y border-white/10">
              {NAV_ITEMS.map((item) => {
                const megaKey = PATH_TO_MEGA[item.path];
                const mega = megaKey ? MEGA_MENUS[megaKey] : null;
                const isOpen = expandedMobile === megaKey;
                return (
                  <div key={item.path} className="py-1">
                    <div className="flex items-center justify-between">
                      <NavLink
                        to={item.path}
                        end={item.path === '/'}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          `flex-1 py-3.5 text-[15px] transition-colors duration-200 ${
                            isActive ? 'font-semibold text-[#4FD4F5]' : 'font-medium text-[#E2E8F0]'
                          }`
                        }
                      >
                        {item.label}
                      </NavLink>
                      {mega && (
                        <button
                          type="button"
                          onClick={() => setExpandedMobile(isOpen ? null : megaKey!)}
                          aria-expanded={isOpen}
                          aria-label={`Toggle ${item.label} submenu`}
                          className="p-3 text-[#94A3B8] transition-colors duration-200 hover:text-white cursor-pointer"
                        >
                          <ChevronDown className={`h-4 w-4 transition-transform duration-200 ease-out ${isOpen ? 'rotate-180 text-[#4FD4F5]' : ''}`} />
                        </button>
                      )}
                    </div>
                    <AnimatePresence initial={false}>
                      {mega && isOpen && (
                        <motion.div
                          initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={MOTION_TRANSITION.accordion}
                          className="overflow-hidden"
                        >
                          <div className="mb-3 grid gap-1 border-l border-white/15 pl-4">
                            {mega.items.map((sub) => (
                              <Link
                                key={sub.to}
                                to={sub.to}
                                onClick={() => setMobileOpen(false)}
                                className="py-2 text-[13px] text-[#CBD5E1] transition-colors duration-200 hover:text-[#4FD4F5]"
                              >
                                {sub.label}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 space-y-2 border-t border-white/10 pt-6">
              <p className="text-xs font-medium text-[#CBD5E1]">{BRAND.companyType}</p>
              <p className="text-xs text-[#94A3B8]">{BRAND.tagline}</p>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
