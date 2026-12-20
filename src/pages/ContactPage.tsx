import { useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, ChevronDown, Copy, ExternalLink, Loader2, Mail, Send } from 'lucide-react';
import { MOTION_TRANSITION } from '../lib/motion';
import { BRAND, SERVICES } from '../data/brand';
import { usePageMeta } from '../hooks/usePageMeta';
import { PageHero } from '../components/ui/PageHero';
import { Section, SectionEyebrow } from '../components/ui/Section';
import { Container } from '../components/ui/Container';
import { StatusBadge } from '../components/ui/StatusBadge';
import { ErrorState } from '../components/ui/FeedbackStates';
import { Reveal } from '../components/ui/Reveal';
import { Button } from '../components/ui/Button';

type EnquiryType = 'business' | 'general';

interface FormValues {
  name: string;
  email: string;
  organization: string;
  enquiryType: EnquiryType;
  serviceRef: string;
  subject: string;
  message: string;
}

type FormErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  name: '',
  email: '',
  organization: '',
  enquiryType: 'business',
  serviceRef: '',
  subject: '',
  message: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const CONTACT_FAQS = [
  {
    q: 'Is qorvandel@gmail.com the official QORVENDEL contact email?',
    a: 'Yes. qorvandel@gmail.com is the official company contact address for QORVENDEL business and general enquiries. You can reach us directly at this address or use the contact form on this page.',
  },
  {
    q: 'How does the contact form deliver my message?',
    a: "When you submit the form, your enquiry is validated by QORVENDEL's server-side API (/api/contact) with spam and rate-limit protection before being forwarded to qorvandel@gmail.com over encrypted SMTP. If automated delivery is unavailable, you can send directly via the mailto fallback.",
  },
  {
    q: 'Are all eight QORVENDEL divisions operational?',
    a: 'No. QORVENDEL AI, Software, Digital, Cloud, Cyber, Robotics, Research, and Systems are planned divisions outlined as part of the proposed corporate blueprint. QORVENDEL remains transparent about its current planning-stage status.',
  },
  {
    q: 'Are there open career vacancies or launched products right now?',
    a: 'No. Both product categories (AI-Powered Tools, Business Software, SaaS Platforms, Enterprise Solutions) and formal hiring are currently marked Coming Soon with zero fake listings.',
  },
];

function buildMailto(values: FormValues): string {
  const subject = encodeURIComponent(
    `[${values.enquiryType === 'business' ? 'Business' : 'General'} Enquiry] ${values.subject.trim()}`,
  );
  const body = encodeURIComponent(
    [
      `Name: ${values.name.trim()}`,
      `Email: ${values.email.trim()}`,
      `Organization: ${values.organization.trim() || '—'}`,
      `Enquiry Type: ${values.enquiryType === 'business' ? 'Business Enquiry' : 'General Enquiry'}`,
      values.enquiryType === 'business'
        ? `Service Focus: ${values.serviceRef || 'General business enquiry'}`
        : null,
      '',
      'Message:',
      values.message.trim(),
    ]
      .filter((line): line is string => line !== null)
      .join('\n'),
  );
  return `mailto:${BRAND.contact.email}?subject=${subject}&body=${body}`;
}

export function ContactPage() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState('');
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [honeypot, setHoneypot] = useState('');
  const prefersReduced = useReducedMotion();
  const mountedAtRef = useRef<number>(Date.now());

  usePageMeta({
    title: 'Contact',
    description:
      'Contact QORVENDEL for business and general enquiries. Reach our official team at qorvandel@gmail.com or send a message through the contact form.',
  });

  const validate = (draft: FormValues): FormErrors => {
    const next: FormErrors = {};
    if (draft.name.trim().length < 2) {
      next.name = 'Please enter your full name (at least 2 characters).';
    }
    if (!EMAIL_PATTERN.test(draft.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (draft.subject.trim().length < 4) {
      next.subject = 'Please provide a brief subject (at least 4 characters).';
    }
    if (draft.message.trim().length < 20) {
      next.message = 'Please include at least 20 characters describing your enquiry.';
    }
    return next;
  };

  const handleChange = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (submitState === 'error' || submitState === 'success') {
      setSubmitState('idle');
      setSubmitError('');
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitState('error');
      setSubmitError('Please review the highlighted fields before sending your enquiry.');
      return;
    }

    setErrors({});
    setSubmitError('');
    setSubmitState('submitting');

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 12_000);
    const apiBase = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '');

    try {
      const response = await fetch(`${apiBase}/api/contact`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          organization: values.organization.trim(),
          enquiryType: values.enquiryType,
          serviceRef: values.enquiryType === 'business' ? values.serviceRef : '',
          subject: values.subject.trim(),
          message: values.message.trim(),
          website: honeypot,
          elapsedMs: Math.max(0, Date.now() - mountedAtRef.current),
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        id?: string;
        saved?: boolean;
        code?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      } | null;

      if (!response.ok || data?.ok !== true) {
        if (response.status === 400 && data?.fieldErrors) {
          setErrors(data.fieldErrors as FormErrors);
        }
        setSubmitState('error');
        if (data?.saved && data?.id) {
          setSubmitError(
            `${data.error ?? 'Automated email delivery is not configured yet.'} Your enquiry was saved for review (Ref: ${data.id}).`,
          );
          return;
        }
        setSubmitError(
          data?.error ||
            'We could not deliver your message right now. Please try again or send your enquiry directly by email.',
        );
        return;
      }

      setSubmitState('success');
    } catch (err) {
      setSubmitState('error');
      const isTimeout = err instanceof DOMException && err.name === 'AbortError';
      setSubmitError(
        isTimeout
          ? 'The request timed out before confirmation was received. Please try again or send your enquiry directly by email.'
          : 'Unable to reach the enquiry service right now. Please check your connection or send your enquiry directly by email.',
      );
    } finally {
      window.clearTimeout(timeoutId);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(BRAND.contact.email);
      setCopyState('copied');
      window.setTimeout(() => setCopyState('idle'), 2600);
    } catch {
      setCopyState('failed');
      window.setTimeout(() => setCopyState('idle'), 3000);
    }
  };

  const resetForm = () => {
    setValues(INITIAL_VALUES);
    setHoneypot('');
    mountedAtRef.current = Date.now();
    setErrors({});
    setSubmitError('');
    setSubmitState('idle');
  };

  return (
    <>
      <PageHero
        code="Contact"
        eyebrow="Enquiries & Communication"
        title="Connect with QORVENDEL."
        description="Reach our team for business discussions, project planning, and general questions through our official company channel."
        badgeLabel="Official contact channel"
        badgeVariant="info"
        meta={[
          { label: 'Official email', value: BRAND.contact.email },
          { label: 'Enquiry tracks', value: 'Business & General' },
          { label: 'Form endpoint', value: 'Validated server-side API' },
        ]}
        actions={
          <Button href={`mailto:${BRAND.contact.email}`} variant="primary" tone="dark">
            Email us directly
            <Mail className="h-4 w-4" />
          </Button>
        }
      />

      {/* Clean 3-column hairline enquiry overview */}
      <Section tone="surface" className="py-12 sm:py-16 border-b border-[#E2E8F0]">
        <Container>
          <div className="grid gap-10 lg:grid-cols-3 lg:gap-12">
            <div className="border-t border-[#CBD5E1] pt-6">
              <p className="text-xs font-semibold text-[#036988]">01 / Business Enquiries</p>
              <h2 className="mt-3 text-xl font-semibold text-[#0B162C]">
                Project &amp; partnership discussions
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                For collaboration ideas, scoped Client Projects, Web Development, Mobile App
                Development, or AI Integration discussions.
              </p>
              <button
                type="button"
                onClick={() => handleChange('enquiryType', 'business')}
                className="mt-5 text-sm font-semibold text-[#036988] hover:text-[#0B162C] cursor-pointer"
              >
                Select in form ?</button>
            </div>

            <div className="border-t border-[#CBD5E1] pt-6">
              <p className="text-xs font-semibold text-[#036988]">02 / General Enquiries</p>
              <h2 className="mt-3 text-xl font-semibold text-[#0B162C]">
                Information &amp; corporate questions
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                For general questions regarding QORVENDEL&apos;s proposed corporate structure,
                planned divisions, or brand communications.
              </p>
              <button
                type="button"
                onClick={() => handleChange('enquiryType', 'general')}
                className="mt-5 text-sm font-semibold text-[#036988] hover:text-[#0B162C] cursor-pointer"
              >
                Select in form ?</button>
            </div>

            <div className="border-t border-[#0B162C] pt-6">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-[#0B162C]">Official Email</p>
                <StatusBadge label="Active" variant="planned" tone="light" />
              </div>
              <a
                href={`mailto:${BRAND.contact.email}`}
                className="mt-3 block text-lg font-semibold text-[#036988] break-all hover:text-[#0B162C]"
              >
                {BRAND.contact.email}
              </a>
              <p className="mt-2 text-sm text-[#475569]">{BRAND.contact.emailNote}</p>
              <div className="mt-5 flex flex-wrap gap-4">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B162C] hover:text-[#036988] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  {copyState === 'copied'
                    ? 'Copied'
                    : copyState === 'failed'
                      ? 'Copy unavailable'
                      : 'Copy email'}
                </button>
                <a
                  href={`mailto:${BRAND.contact.email}`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B162C] hover:text-[#036988]"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Open mail app
                </a>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Clean White Contact Form (100% preserving /api/contact + honeypot + elapsedMs + fallbacks) */}
      <Section tone="light">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <Reveal className="lg:col-span-4 space-y-5">
              <SectionEyebrow code="03" label="Contact Form" tone="light" />
              <h2 className="text-3xl font-semibold tracking-[-0.022em] text-[#0B162C]">
                Send an enquiry message.
              </h2>
              <p className="text-sm leading-[1.75] text-[#475569]">
                Choose Business or General Enquiries and share the relevant context. Your message
                is validated server-side before delivery to{' '}
                <span className="font-semibold text-[#0B162C]">{BRAND.contact.email}</span>.
              </p>
              <p className="border-l-2 border-[#CBD5E1] pl-4 text-xs leading-relaxed text-[#52627A]">
                Please avoid sharing sensitive passwords or confidential credentials through this
                form.
              </p>
            </Reveal>

            <Reveal delay={0.06} className="lg:col-span-8">
              <div className="border-t-2 border-[#0B162C] pt-8">
                {submitState === 'success' ? (
                  <div role="status" aria-live="polite" className="space-y-6">
                    <div className="flex items-start gap-4">
                      <CheckCircle2
                        className="mt-0.5 h-6 w-6 shrink-0 text-[#0D7A5A]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-xs font-semibold text-[#0D7A5A]">Enquiry sent</p>
                        <h3 className="mt-1 text-2xl font-semibold text-[#0B162C]">
                          Your message has been delivered.
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">
                          Thank you, <strong className="text-[#0B162C]">{values.name}</strong>. Your
                          enquiry was sent to{' '}
                          <span className="font-semibold text-[#0B162C]">{BRAND.contact.email}</span>.
                          We&apos;ll respond using the email address you provided.
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-[#E2E8F0] pt-5 text-sm space-y-2 text-[#475569]">
                      <p>
                        <span className="font-semibold text-[#0B162C]">Category:</span>{' '}
                        {values.enquiryType === 'business'
                          ? 'Business Enquiries'
                          : 'General Enquiries'}
                      </p>
                      {values.enquiryType === 'business' && values.serviceRef && (
                        <p>
                          <span className="font-semibold text-[#0B162C]">Service focus:</span>{' '}
                          {values.serviceRef}
                        </p>
                      )}
                      <p>
                        <span className="font-semibold text-[#0B162C]">Subject:</span>{' '}
                        {values.subject}
                      </p>
                      <p>
                        <span className="font-semibold text-[#0B162C]">Reply to:</span>{' '}
                        {values.email}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <Button variant="primary" tone="light" onClick={resetForm}>
                        Send another message
                      </Button>
                      <Button href={`mailto:${BRAND.contact.email}`} variant="secondary" tone="light">
                        Open mail app
                      </Button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    {/* Invisible anti-spam honeypot field — do not fill */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden"
                    >
                      <label htmlFor="contact-website">Website</label>
                      <input
                        id="contact-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={honeypot}
                        onChange={(e) => setHoneypot(e.target.value)}
                      />
                    </div>

                    {submitState === 'error' && submitError && (
                      <div className="space-y-3">
                        <ErrorState
                          tone="light"
                          title="Message could not be sent"
                          description={submitError}
                        />
                        <a
                          href={buildMailto(values)}
                          className="inline-flex items-center gap-2 text-xs font-semibold text-[#036988] hover:text-[#0B162C]"
                        >
                          <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                          Send via your mail app instead
                        </a>
                      </div>
                    )}

                    <fieldset>
                      <legend className="text-xs font-semibold text-[#0B162C]">Enquiry type</legend>
                      <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
                        {(
                          [
                            { id: 'business', label: 'Business Enquiries' },
                            { id: 'general', label: 'General Enquiries' },
                          ] as const
                        ).map((opt) => {
                          const active = values.enquiryType === opt.id;
                          return (
                            <label
                              key={opt.id}
                              className={`flex items-center gap-3 rounded-[2px] border px-4 py-3 text-sm font-medium cursor-pointer ${ active ? 'border-[#0B162C] bg-[#F8FAFC] text-[#0B162C]' : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1]' }`}
                            >
                              <input
                                type="radio"
                                name="enquiryType"
                                value={opt.id}
                                checked={active}
                                onChange={() => handleChange('enquiryType', opt.id)}
                                className="accent-[#0B162C]"
                              />
                              <span>{opt.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>

                    {values.enquiryType === 'business' && (
                      <div>
                        <label
                          htmlFor="contact-service"
                          className="block text-xs font-semibold text-[#0B162C]"
                        >
                          Service focus <span className="font-normal text-[#52627A]">(optional)</span>
                        </label>
                        <select
                          id="contact-service"
                          value={values.serviceRef}
                          onChange={(e) => handleChange('serviceRef', e.target.value)}
                          className="mt-2 w-full rounded-[2px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#0284A8] focus:outline-none"
                        >
                          <option value="">General business enquiry</option>
                          {SERVICES.map((srv) => (
                            <option key={srv.id} value={srv.name}>
                              {srv.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-xs font-semibold text-[#0B162C]"
                        >
                          Full name <span className="text-rose-700">*</span>
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          autoComplete="name"
                          value={values.name}
                          onChange={(e) => handleChange('name', e.target.value)}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? 'contact-name-error' : undefined}
                          placeholder="Your name"
                          className={`mt-2 w-full rounded-[2px] border px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#52627A] focus:outline-none ${ errors.name ? 'border-rose-500 bg-rose-50/40 focus:border-rose-600' : 'border-[#CBD5E1] bg-white focus:border-[#0284A8]' }`}
                        />
                        {errors.name && (
                          <p id="contact-name-error" className="mt-1.5 text-xs text-rose-700">
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-xs font-semibold text-[#0B162C]"
                        >
                          Email address <span className="text-rose-700">*</span>
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          autoComplete="email"
                          value={values.email}
                          onChange={(e) => handleChange('email', e.target.value)}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'contact-email-error' : undefined}
                          placeholder="name@organization.com"
                          className={`mt-2 w-full rounded-[2px] border px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#52627A] focus:outline-none ${ errors.email ? 'border-rose-500 bg-rose-50/40 focus:border-rose-600' : 'border-[#CBD5E1] bg-white focus:border-[#0284A8]' }`}
                        />
                        {errors.email && (
                          <p id="contact-email-error" className="mt-1.5 text-xs text-rose-700">
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-org"
                          className="block text-xs font-semibold text-[#0B162C]"
                        >
                          Organization <span className="font-normal text-[#52627A]">(optional)</span>
                        </label>
                        <input
                          id="contact-org"
                          type="text"
                          autoComplete="organization"
                          value={values.organization}
                          onChange={(e) => handleChange('organization', e.target.value)}
                          placeholder="Company or team"
                          className="mt-2 w-full rounded-[2px] border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#52627A] focus:border-[#0284A8] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-subject"
                          className="block text-xs font-semibold text-[#0B162C]"
                        >
                          Subject <span className="text-rose-700">*</span>
                        </label>
                        <input
                          id="contact-subject"
                          type="text"
                          value={values.subject}
                          onChange={(e) => handleChange('subject', e.target.value)}
                          aria-invalid={Boolean(errors.subject)}
                          aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                          placeholder="Brief summary of enquiry"
                          className={`mt-2 w-full rounded-[2px] border px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#52627A] focus:outline-none ${ errors.subject ? 'border-rose-500 bg-rose-50/40 focus:border-rose-600' : 'border-[#CBD5E1] bg-white focus:border-[#0284A8]' }`}
                        />
                        {errors.subject && (
                          <p id="contact-subject-error" className="mt-1.5 text-xs text-rose-700">
                            {errors.subject}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="contact-message"
                          className="block text-xs font-semibold text-[#0B162C]"
                        >
                          Message <span className="text-rose-700">*</span>
                        </label>
                        <span
                          className="text-xs text-[#52627A] tabular-nums"
                          aria-live="polite"
                        >
                          {values.message.trim().length} / 4,000
                        </span>
                      </div>
                      <textarea
                        id="contact-message"
                        rows={5}
                        maxLength={4000}
                        value={values.message}
                        onChange={(e) => handleChange('message', e.target.value)}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={
                          errors.message ? 'contact-message-error' : 'contact-message-hint'
                        }
                        placeholder="Share relevant context about your enquiry..."
                        className={`mt-2 w-full resize-y rounded-[2px] border px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#52627A] focus:outline-none ${ errors.message ? 'border-rose-500 bg-rose-50/40 focus:border-rose-600' : 'border-[#CBD5E1] bg-white focus:border-[#0284A8]' }`}
                      />
                      {errors.message ? (
                        <p id="contact-message-error" className="mt-1.5 text-xs text-rose-700">
                          {errors.message}
                        </p>
                      ) : (
                        <p id="contact-message-hint" className="mt-1.5 text-xs text-[#52627A]">
                          Minimum 20 characters.
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-[#52627A]">
                        Protected by server-side validation and rate limiting.
                      </p>
                      <Button
                        type="submit"
                        variant="primary"
                        tone="light"
                        disabled={submitState === 'submitting'}
                      >
                        {submitState === 'submitting' ? (
                          <>
                            <Loader2 className="h-4 w-4" aria-hidden="true" />
                            Sending...
                          </>
                        ) : (
                          <>
                            Send enquiry
                            <Send className="h-4 w-4" aria-hidden="true" />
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

      {/* Clean FAQ Band */}
      <Section tone="surface" className="border-t border-[#E2E8F0]">
        <Container>
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <SectionEyebrow code="FAQ" label="Transparency Notes" tone="light" />
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.022em] text-[#0B162C]">
                Common questions on current status.
              </h2>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#CBD5E1] border-y border-[#CBD5E1]">
              {CONTACT_FAQS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={item.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? -1 : idx)}
                      aria-expanded={open}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left text-[15px] font-semibold text-[#0B162C] hover:text-[#036988] cursor-pointer"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#52627A] transition-transform duration-200 ease-out ${ open ? 'rotate-180 text-[#0B162C]' : '' }`}
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={MOTION_TRANSITION.accordion}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 pr-8 text-sm leading-relaxed text-[#475569]">
                            {item.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
