import type { ReactNode } from 'react';

export type SectionTone = 'dark' | 'deep' | 'light' | 'surface';

interface SectionProps {
  id?: string;
  tone?: SectionTone;
  grid?: boolean;
  className?: string;
  children: ReactNode;
}

const TONE_CLASSES: Record<SectionTone, string> = {
  deep: 'bg-[#071124] text-[#F1F5F9]',
  dark: 'bg-[#0B162C] text-[#F1F5F9]',
  light: 'bg-[#FFFFFF] text-[#0F172A]',
  surface: 'bg-[#F6F8FB] text-[#0F172A]',
};

export function Section({
  id,
  tone = 'light',
  className = '',
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      className={`relative scroll-mt-[96px] py-24 sm:py-28 lg:py-32 ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </section>
  );
}

interface SectionEyebrowProps {
  code?: string;
  label: string;
  tone?: 'dark' | 'light';
  className?: string;
}

export function SectionEyebrow({
  code,
  label,
  tone = 'light',
  className = '',
}: SectionEyebrowProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 text-[12px] font-medium ${className}`}>
      {code && (
        <span className={`tabular-nums ${tone === 'dark' ? 'text-[#4FD4F5]' : 'text-[#036988]'}`}>
          {code}
        </span>
      )}
      {code && (
        <span className={tone === 'dark' ? 'text-white/25' : 'text-[#CBD5E1]'} aria-hidden="true">
          —
        </span>
      )}
      <span className={tone === 'dark' ? 'text-[#CBD5E1]' : 'text-[#52627A]'}>
        {label}
      </span>
    </div>
  );
}
