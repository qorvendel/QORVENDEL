import { ArrowLeft } from 'lucide-react';
import { usePageMeta } from '../hooks/usePageMeta';
import { Container } from '../components/ui/Container';
import { SectionEyebrow } from '../components/ui/Section';
import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  usePageMeta({
    title: 'Page Not Found',
    description: 'The requested page could not be found on the QORVENDEL website.',
  });

  return (
    <section className="flex min-h-[75vh] items-center bg-white pt-32 pb-20">
      <Container>
        <div className="max-w-xl">
          <SectionEyebrow code="404" label="Page not found" tone="light" />
          <h1 className="mt-5 text-4xl font-semibold tracking-[-0.025em] text-[#0B162C] sm:text-5xl">
            This page does not exist.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#475569]">
            The URL you requested may have moved or does not correspond to a section of the
            QORVENDEL website.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to="/" variant="primary" tone="light">
              <ArrowLeft className="h-4 w-4" />
              Return home
            </Button>
            <Button to="/divisions" variant="secondary" tone="light">
              View divisions
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
