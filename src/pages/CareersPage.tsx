import { useRef, useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, FileText, Loader2, Upload } from 'lucide-react';
import {
  CORE_VALUES,
  FUTURE_DISCIPLINES,
  GROWTH_PRINCIPLES,
} from '../data/brand';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageHero } from '../components/ui/PageHero';
import { Section, SectionEyebrow } from '../components/ui/Section';
import { Container } from '../components/ui/Container';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EmptyState, ErrorState } from '../components/ui/FeedbackStates';
import { Reveal } from '../components/ui/Reveal';
import { Button } from '../components/ui/Button';

const DISCIPLINE_OPTIONS = [
  'AI & Machine Learning',
  'Software & Cloud Engineering',
  'Cybersecurity & Infrastructure',
  'Product Design & Research',
  'General Talent Registry',
] as const;

export function CareersPage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [disciplineTrack, setDisciplineTrack] = useState<string>(DISCIPLINE_OPTIONS[0]);
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState('');
  const [submittedId, setSubmittedId] = useState('');
  const mountedAtRef = useRef(Date.now());
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  usePageMeta({
    title: 'Careers',
    description:
      'QORVENDEL Careers — Future opportunities, company culture, and career growth principles. Formal hiring is Coming Soon with no active vacancies published.',
  });

  const handleApplicationSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (fullName.trim().length < 2) errs.fullName = 'Full name must be at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errs.email = 'Please enter a valid email address.';
    if (coverNote.trim().length < 20) errs.coverNote = 'Cover note must be at least 20 characters.';
    if (resumeFile && resumeFile.size > 5 * 1024 * 1024) {
      errs.resume = 'Resume file must be 5 MB or smaller.';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setSubmitState('error');
      setSubmitError('Please review the highlighted fields before submitting.');
      return;
    }

    setFieldErrors({});
    setSubmitError('');
    setSubmitState('submitting');

    const formData = new FormData();
    formData.append('fullName', fullName.trim());
    formData.append('email', email.trim());
    formData.append('phone', phone.trim());
    formData.append('location', location.trim());
    formData.append('disciplineTrack', disciplineTrack);
    formData.append('portfolioUrl', portfolioUrl.trim());
    formData.append('linkedinUrl', linkedinUrl.trim());
    formData.append('coverNote', coverNote.trim());
    formData.append('website', honeypot);
    formData.append('elapsedMs', String(Math.max(0, Date.now() - mountedAtRef.current)));
    if (resumeFile) {
      formData.append('resume', resumeFile);
    }

    const apiBase = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');
    try {
      const response = await fetch(`${apiBase}/api/careers/applications`, {
        method: 'POST',
        body: formData,
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        id?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (!response.ok || data?.ok !== true) {
        if (data?.fieldErrors) setFieldErrors(data.fieldErrors);
        setSubmitState('error');
        setSubmitError(data?.error || 'Could not submit your talent profile. Please try again.');
        return;
      }

      setSubmittedId(data.id ?? '');
      setSubmitState('success');
    } catch {
      setSubmitState('error');
      setSubmitError('Unable to reach the server right now. Please try again shortly.');
    }
  };

  const resetForm = () => {
    setFullName('');
    setEmail('');
    setPhone('');
    setLocation('');
    setPortfolioUrl('');
    setLinkedinUrl('');
    setCoverNote('');
    setResumeFile(null);
    setFieldErrors({});
    setSubmitError('');
    setSubmitState('idle');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <>
      <PageHero
        code="Careers"
        eyebrow="Future Talent & Culture"
        title="Preparing a culture built for thoughtful builders."
        description="QORVENDEL is currently in its planning phase. Formal recruiting has not opened, and no live vacancies are published at this time."
        badgeLabel="Coming soon"
        badgeVariant="coming-soon"
        meta={[
          { label: 'Active vacancies', value: '0 open positions' },
          { label: 'Recruiting status', value: 'Coming soon' },
          { label: 'Planned tracks', value: '4 discipline areas' },
        ]}
      />

      {/* Current Openings Honest Empty State */}
      <Section tone="light">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
            <div>
              <SectionEyebrow code="01" label="Open Vacancies" tone="light" />
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.022em] text-[#0B162C]">
                Current openings
              </h2>
            </div>
            <StatusBadge label="0 active positions — Coming soon" variant="coming-soon" tone="light" />
          </div>

          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              <EmptyState
                tone="light"
                title="No vacancies currently open"
                description="Formal hiring has not launched yet, and QORVENDEL does not list placeholder job openings. When recruitment opens, verified opportunities will be published directly on this page."
              />
            </div>

            <aside className="lg:col-span-4 border-t border-[#CBD5E1] pt-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-1 space-y-3">
              <p className="text-xs font-semibold text-[#0B162C]">
                What we will publish when hiring opens
              </p>
              <ul className="space-y-2 text-sm text-[#475569]">
                <li>• Clear role scope and division alignment</li>
                <li>• Transparent expectations and review process</li>
                <li>• Collaboration and working-model details</li>
              </ul>
            </aside>
          </div>
        </Container>
      </Section>

      {/* Future Opportunities — Open 2-column list */}
      <Section tone="surface" className="border-t border-[#E2E8F0]">
        <Container>
          <Reveal className="max-w-2xl">
            <SectionEyebrow code="02" label="Future Opportunities" tone="light" />
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.022em] text-[#0B162C]">
              Disciplines envisioned as future teams take shape.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#475569]">
              These tracks reflect planned areas of long-term hiring rather than active
              requisitions.
            </p>
          </Reveal>

          <div className="mt-12 grid gap-x-14 gap-y-10 md:grid-cols-2">
            {FUTURE_DISCIPLINES.map((track, idx) => (
              <Reveal key={track.code} delay={idx * 0.04}>
                <div className="border-t border-[#CBD5E1] pt-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#036988] tabular-nums">
                      {track.code}
                    </span>
                    <StatusBadge label="Coming soon" variant="coming-soon" tone="light" />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-[#0B162C]">{track.title}</h3>
                  <p className="mt-2.5 text-sm leading-[1.75] text-[#475569]">
                    {track.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* Company Culture */}
      <Section tone="light" className="border-t border-[#E2E8F0]">
        <Container>
          <Reveal className="max-w-2xl">
            <SectionEyebrow code="03" label="Company Culture" tone="light" />
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.022em] text-[#0B162C]">
              Culture anchored in our six core values.
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_VALUES.map((val, idx) => (
              <Reveal key={val.name} delay={(idx % 3) * 0.04}>
                <div className="border-t border-[#E2E8F0] pt-5">
                  <span className="text-xs font-semibold text-[#036988] tabular-nums">
                    {val.index}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-[#0B162C]">{val.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">{val.principle}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      {/* Career Growth */}
      <Section tone="surface" className="border-t border-[#E2E8F0]">
        <Container>
          <Reveal className="max-w-2xl">
            <SectionEyebrow code="04" label="Career Growth" tone="light" />
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.022em] text-[#0B162C]">
              Principles designed to support enduring growth.
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {GROWTH_PRINCIPLES.map((item, idx) => (
              <Reveal key={item.code} delay={idx * 0.04}>
                <div className="border-t border-[#0B162C] pt-5">
                  <span className="text-xs font-semibold text-[#036988] tabular-nums">
                    {item.code}
                  </span>
                  <h3 className="mt-3 text-xl font-semibold text-[#0B162C]">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-[1.75] text-[#475569]">{item.description}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-14 border-t border-[#CBD5E1] pt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[#475569]">
              Questions regarding QORVENDEL&apos;s direction can be sent via our Contact page.
            </p>
            <Button to="/contact" variant="primary" tone="light">
              Contact page
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Container>
      </Section>

      {/* Future Talent Registry — Persistent Application & Resume Submission */}
      <Section id="talent-registry" tone="light" className="border-t border-[#E2E8F0]">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-4 space-y-5">
              <SectionEyebrow code="05" label="Talent Registry" tone="light" />
              <h2 className="text-3xl font-semibold tracking-[-0.022em] text-[#0B162C]">
                Register future interest.
              </h2>
              <p className="text-sm leading-[1.75] text-[#475569]">
                While no active vacancies are open yet, engineers, researchers, and designers may
                submit their profile and resume (PDF, DOC, or DOCX up to 5 MB) for future
                consideration when hiring begins.
              </p>
            </Reveal>

            <Reveal delay={0.06} className="lg:col-span-8">
              <div className="border-t-2 border-[#0B162C] pt-8">
                {submitState === 'success' ? (
                  <div role="status" aria-live="polite" className="space-y-5">
                    <div className="flex items-start gap-4">
                      <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#0D7A5A]" aria-hidden="true" />
                      <div>
                        <p className="text-xs font-semibold text-[#0D7A5A]">Profile recorded</p>
                        <h3 className="mt-1 text-2xl font-semibold text-[#0B162C]">
                          Thank you for registering your interest.
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                          Your submission for <strong className="text-[#0B162C]">{disciplineTrack}</strong>{' '}
                          has been stored securely{submittedId ? ` (Ref: ${submittedId})` : ''}.
                        </p>
                      </div>
                    </div>
                    <Button type="button" variant="secondary" tone="light" onClick={resetForm}>
                      Submit another profile
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleApplicationSubmit} noValidate className="space-y-6">
                    {submitState === 'error' && submitError && (
                      <ErrorState tone="light" title="Submission could not be completed" description={submitError} />
                    )}

                    <div className="sr-only" aria-hidden="true">
                      <label htmlFor="career-website">Website</label>
                      <input
                        id="career-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <label htmlFor="career-name" className="block text-xs font-semibold text-[#0B162C]">
                          Full name <span className="text-rose-700">*</span>
                        </label>
                        <input
                          id="career-name"
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Your full name"
                          className={`mt-2 w-full rounded-[2px] border px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none ${
                            fieldErrors.fullName ? 'border-rose-500 bg-rose-50/40' : 'border-[#CBD5E1] bg-white focus:border-[#0284A8]'
                          }`}
                        />
                        {fieldErrors.fullName && <p className="mt-1.5 text-xs text-rose-700">{fieldErrors.fullName}</p>}
                      </div>

                      <div>
                        <label htmlFor="career-email" className="block text-xs font-semibold text-[#0B162C]">
                          Email <span className="text-rose-700">*</span>
                        </label>
                        <input
                          id="career-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className={`mt-2 w-full rounded-[2px] border px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none ${
                            fieldErrors.email ? 'border-rose-500 bg-rose-50/40' : 'border-[#CBD5E1] bg-white focus:border-[#0284A8]'
                          }`}
                        />
                        {fieldErrors.email && <p className="mt-1.5 text-xs text-rose-700">{fieldErrors.email}</p>}
                      </div>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-3">
                      <div>
                        <label htmlFor="career-track" className="block text-xs font-semibold text-[#0B162C]">
                          Discipline track <span className="text-rose-700">*</span>
                        </label>
                        <select
                          id="career-track"
                          value={disciplineTrack}
                          onChange={(e) => setDisciplineTrack(e.target.value)}
                          className="mt-2 w-full rounded-[2px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0284A8] focus:outline-none"
                        >
                          {DISCIPLINE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label htmlFor="career-location" className="block text-xs font-semibold text-[#0B162C]">
                          Location <span className="font-normal text-[#52627A]">(optional)</span>
                        </label>
                        <input
                          id="career-location"
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="City, Country"
                          className="mt-2 w-full rounded-[2px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0284A8] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="career-phone" className="block text-xs font-semibold text-[#0B162C]">
                          Phone <span className="font-normal text-[#52627A]">(optional)</span>
                        </label>
                        <input
                          id="career-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+1 ..."
                          className="mt-2 w-full rounded-[2px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0284A8] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <label htmlFor="career-portfolio" className="block text-xs font-semibold text-[#0B162C]">
                          Portfolio / GitHub URL <span className="font-normal text-[#52627A]">(optional)</span>
                        </label>
                        <input
                          id="career-portfolio"
                          type="url"
                          value={portfolioUrl}
                          onChange={(e) => setPortfolioUrl(e.target.value)}
                          placeholder="https://..."
                          className="mt-2 w-full rounded-[2px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0284A8] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label htmlFor="career-linkedin" className="block text-xs font-semibold text-[#0B162C]">
                          LinkedIn URL <span className="font-normal text-[#52627A]">(optional)</span>
                        </label>
                        <input
                          id="career-linkedin"
                          type="url"
                          value={linkedinUrl}
                          onChange={(e) => setLinkedinUrl(e.target.value)}
                          placeholder="https://linkedin.com/in/..."
                          className="mt-2 w-full rounded-[2px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0284A8] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="career-note" className="block text-xs font-semibold text-[#0B162C]">
                        Background &amp; interests <span className="text-rose-700">*</span>
                      </label>
                      <textarea
                        id="career-note"
                        rows={4}
                        maxLength={4000}
                        value={coverNote}
                        onChange={(e) => setCoverNote(e.target.value)}
                        placeholder="Share your engineering, research, or design background (minimum 20 characters)..."
                        className={`mt-2 w-full resize-y rounded-[2px] border px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none ${
                          fieldErrors.coverNote ? 'border-rose-500 bg-rose-50/40' : 'border-[#CBD5E1] bg-white focus:border-[#0284A8]'
                        }`}
                      />
                      {fieldErrors.coverNote && <p className="mt-1.5 text-xs text-rose-700">{fieldErrors.coverNote}</p>}
                    </div>

                    <div>
                      <label htmlFor="career-resume" className="block text-xs font-semibold text-[#0B162C]">
                        Resume / CV <span className="font-normal text-[#52627A]">(optional · PDF, DOC, DOCX · max 5 MB)</span>
                      </label>
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <label
                          htmlFor="career-resume"
                          className="inline-flex items-center gap-2 rounded-[2px] border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-semibold text-[#0B162C] transition-colors hover:border-[#0284A8] cursor-pointer"
                        >
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          {resumeFile ? 'Replace file' : 'Choose file'}
                        </label>
                        <input
                          ref={fileInputRef}
                          id="career-resume"
                          type="file"
                          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                          onChange={(e) => setResumeFile(e.target.files?.[0] ?? null)}
                          className="sr-only"
                        />
                        {resumeFile && (
                          <span className="inline-flex items-center gap-1.5 text-xs text-[#334155]">
                            <FileText className="h-3.5 w-3.5 text-[#0284A8]" aria-hidden="true" />
                            {resumeFile.name} ({Math.max(1, Math.round(resumeFile.size / 1024))} KB)
                          </span>
                        )}
                      </div>
                      {fieldErrors.resume && <p className="mt-1.5 text-xs text-rose-700">{fieldErrors.resume}</p>}
                    </div>

                    <div className="pt-2">
                      <Button type="submit" variant="primary" tone="light" disabled={submitState === 'submitting'}>
                        {submitState === 'submitting' ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            Submit talent profile
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            </Reveal>
          </div>
        </Container>
      </Section>
    </>
  );
}
