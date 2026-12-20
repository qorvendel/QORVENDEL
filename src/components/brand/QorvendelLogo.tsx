import { BRAND } from '../../data/brand';

interface QorvendelLogoProps {
  tone?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

/**
 * Official QORVENDEL emblem image (exact untouched emblem crop from the
 * supplied official brand asset in /public/images/qorvendel-emblem.png).
 */
export function QorvendelMark({
  className = 'h-10 w-auto',
}: {
  tone?: 'dark' | 'light';
  className?: string;
}) {
  return (
    <img
      src="/images/qorvendel-emblem.png"
      alt={`${BRAND.name} emblem`}
      width={516}
      height={308}
      decoding="async"
      className={`block object-contain select-none mix-blend-lighten ${className}`}
    />
  );
}

/**
 * Compact horizontal header lockup pairing the exact untouched official emblem
 * alongside the exact untouched official QORVENDEL wordmark (~25% larger and
 * significantly clearer on desktop and mobile while staying aligned with nav).
 */
export function QorvendelHeaderLogo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 sm:gap-3 select-none ${className}`}>
      <img
        src="/images/qorvendel-emblem.png"
        alt=""
        width={516}
        height={308}
        decoding="async"
        className="block h-[32px] sm:h-[36px] lg:h-[36px] xl:h-[40px] w-auto object-contain shrink-0 mix-blend-lighten"
      />
      <img
        src="/images/qorvendel-wordmark.png"
        alt={BRAND.name}
        width={804}
        height={84}
        decoding="async"
        className="block h-[12px] sm:h-[14px] lg:h-[13.5px] xl:h-[16px] w-auto object-contain shrink-0 mix-blend-lighten translate-y-[1px]"
      />
    </span>
  );
}

/**
 * Complete official QORVENDEL logo lockup (exact untouched emblem, wordmark,
 * colors, proportions, and "POWERING THE NEXT ERA" tagline from the supplied
 * official brand asset in /public/images/qorvendel-logo-lockup.png).
 */
export function QorvendelLogo({
  size = 'md',
  className = '',
}: QorvendelLogoProps) {
  const sizeClasses = {
    sm: 'h-[48px] w-auto',
    md: 'h-[64px] sm:h-[72px] w-auto',
    lg: 'h-[104px] sm:h-[124px] w-auto',
  };

  return (
    <span className={`inline-flex items-center select-none ${className}`}>
      <img
        src="/images/qorvendel-logo-lockup.png"
        alt={`${BRAND.name} — ${BRAND.tagline}`}
        width={848}
        height={426}
        decoding="async"
        className={`block object-contain mix-blend-lighten ${sizeClasses[size]}`}
      />
    </span>
  );
}
