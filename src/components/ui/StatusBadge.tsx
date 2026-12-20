export type BadgeVariant =
  | 'planned'
  | 'coming-soon'
  | 'proposed'
  | 'exploratory'
  | 'info';

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
  tone?: 'dark' | 'light';
  className?: string;
}

/**
 * Quiet editorial status indicator — pure dot + typography with zero bubble pill clutter.
 */
export function StatusBadge({
  label,
  variant = 'planned',
  tone = 'light',
  className = '',
}: StatusBadgeProps) {
  const isAccent = variant === 'planned' || variant === 'exploratory';

  const textColor =
    tone === 'dark'
      ? isAccent
        ? 'text-[#7DD3E8]'
        : 'text-[#CBD5E1]'
      : isAccent
        ? 'text-[#036988]'
        : 'text-[#475569]';

  const dotColor =
    tone === 'dark'
      ? isAccent
        ? 'bg-[#4FD4F5]'
        : 'bg-[#94A3B8]'
      : isAccent
        ? 'bg-[#0284A8]'
        : 'bg-[#64748B]';

  return (
    <span
      className={`inline-flex items-center gap-2 text-[12px] font-medium tracking-[0.005em] whitespace-nowrap ${textColor} ${className}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dotColor}`} aria-hidden="true" />
      {label}
    </span>
  );
}
