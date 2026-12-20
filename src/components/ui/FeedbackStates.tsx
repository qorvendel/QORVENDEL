import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: 'dark' | 'light';
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  tone = 'light',
}: EmptyStateProps) {
  const isDark = tone === 'dark';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`rounded-[2px] border px-8 py-14 text-left sm:flex sm:items-center sm:justify-between sm:gap-8 ${ isDark ? 'border-white/15 bg-white/[0.03] text-[#F1F5F9]' : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A]' }`}
    >
      <div className="max-w-xl">
        <h3 className="text-lg font-semibold tracking-[-0.015em]">{title}</h3>
        <p className={`mt-2 text-sm leading-relaxed ${isDark ? 'text-[#CBD5E1]' : 'text-[#475569]'}`}>
          {description}
        </p>
      </div>
      {actionLabel && onAction && (
        <div className="mt-6 shrink-0 sm:mt-0">
          <Button variant="secondary" tone={tone} onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

interface ErrorStateProps {
  title: string;
  description: string;
  tone?: 'dark' | 'light';
}

export function ErrorState({ title, description, tone = 'light' }: ErrorStateProps) {
  const isDark = tone === 'dark';

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 rounded-[2px] border px-4 py-3.5 text-sm ${ isDark ? 'border-rose-400/35 bg-rose-500/10 text-rose-100' : 'border-rose-200 bg-rose-50 text-rose-950' }`}
    >
      <AlertCircle
        className={`mt-0.5 h-4 w-4 shrink-0 ${isDark ? 'text-rose-300' : 'text-rose-700'}`}
        aria-hidden="true"
      />
      <div>
        <p className="font-semibold">{title}</p>
        <p className={`mt-0.5 leading-relaxed ${isDark ? 'text-rose-200/90' : 'text-rose-800'}`}>
          {description}
        </p>
      </div>
    </div>
  );
}
