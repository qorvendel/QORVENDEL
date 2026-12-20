import { ArrowUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BRAND, DIVISIONS, NAV_ITEMS, PRODUCT_CATEGORIES, SERVICES } from '../../data/brand';
import { QorvendelLogo } from '../brand/QorvendelLogo';
import { Container } from '../ui/Container';
import { Reveal } from '../ui/Reveal';

export function SiteFooter() {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="bg-[#071124] text-[#CBD5E1] border-t border-white/10">
      <Container className="py-20 lg:py-24">
        {/* Top corporate row */}
        <Reveal className="flex flex-col gap-6 border-b border-white/10 pb-12 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-4">
            <Link to="/" className="inline-block transition-opacity duration-200 hover:opacity-90" aria-label="QORVENDEL Home">
              <QorvendelLogo tone="dark" size="lg" />
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-[#94A3B8]">
              {BRAND.companyType}. {BRAND.positioning} focused on disciplined digital engineering
              and long-term technology platforms.
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            className="group inline-flex items-center gap-2 self-start sm:self-auto text-xs font-medium text-[#CBD5E1] transition-colors duration-200 hover:text-white cursor-pointer"
          >
            Back to top
            <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" aria-hidden="true" />
          </button>
        </Reveal>

        {/* Clean 5-column sitemap */}
        <Reveal delay={0.05} className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold text-white">Company</h2>
            <ul className="mt-4 space-y-2.5">
              {NAV_ITEMS.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className="text-sm text-[#94A3B8] transition-colors duration-200 hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold text-white">Planned Divisions</h2>
            <ul className="mt-4 space-y-2.5">
              {DIVISIONS.map((div) => (
                <li key={div.id}>
                  <Link
                    to={`/divisions#${div.id}`}
                    className="text-sm text-[#94A3B8] transition-colors duration-200 hover:text-white"
                  >
                    {div.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold text-white">Products (Coming Soon)</h2>
            <ul className="mt-4 space-y-2.5">
              {PRODUCT_CATEGORIES.map((prod) => (
                <li key={prod.id}>
                  <Link
                    to={`/products#${prod.id}`}
                    className="text-sm text-[#94A3B8] transition-colors duration-200 hover:text-white"
                  >
                    {prod.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h2 className="text-xs font-semibold text-white">Services</h2>
            <ul className="mt-4 space-y-2.5">
              {SERVICES.map((srv) => (
                <li key={srv.id}>
                  <Link
                    to={`/services#${srv.id}`}
                    className="text-sm text-[#94A3B8] transition-colors duration-200 hover:text-white"
                  >
                    {srv.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="text-xs font-semibold text-white">Contact</h2>
            <div className="mt-4 space-y-2.5">
              <a
                href={`mailto:${BRAND.contact.email}`}
                className="block text-sm font-medium text-[#4FD4F5] break-all transition-colors duration-200 hover:text-white"
              >
                {BRAND.contact.email}
              </a>
              <p className="text-xs leading-relaxed text-[#94A3B8]">
                {BRAND.contact.emailNote}
              </p>
              <Link
                to="/contact"
                className="inline-block pt-1 text-sm font-medium text-white underline underline-offset-4 decoration-white/30 transition-colors duration-200 hover:decoration-[#4FD4F5]"
              >
                Contact page
              </Link>
            </div>
          </div>
        </Reveal>

        {/* Legal & transparency footer line */}
        <div className="mt-14 border-t border-white/10 pt-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-xs leading-relaxed text-[#A8B8CE]">
              {BRAND.transparencyNotice}
            </p>
            <p className="text-xs text-[#94A3B8]">
              Formal Terms of Use and Privacy Policy documentation will be published prior to
              commercial operations.
            </p>
          </div>
          <p className="shrink-0 text-xs text-[#A8B8CE]">
            © {new Date().getFullYear()} {BRAND.name}
          </p>
        </div>
      </Container>
    </footer>
  );
}
