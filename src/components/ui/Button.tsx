import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'gold' | 'ghost';

interface CommonProps {
  variant?: ButtonVariant;
  tone?: 'dark' | 'light';
  children: ReactNode;
  className?: string;
}

type ButtonAsButton = CommonProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    to?: undefined;
    href?: undefined;
  };

type ButtonAsLink = CommonProps & {
  to: string;
  href?: undefined;
  onClick?: () => void;
};

type ButtonAsAnchor = CommonProps & {
  href: string;
  to?: undefined;
  onClick?: () => void;
  target?: string;
  rel?: string;
};

type ButtonProps = ButtonAsButton | ButtonAsLink | ButtonAsAnchor;

function getClasses(variant: ButtonVariant, tone: 'dark' | 'light', className: string) {
  const base =
    'group inline-flex items-center justify-center gap-2.5 rounded-[2px] text-[13.5px] font-medium tracking-[0.01em] transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out active:scale-[0.985] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-3';

  const pad = variant === 'ghost' ? 'px-0 py-1' : 'px-6 py-3';

  const variants: Record<ButtonVariant, string> =
    tone === 'dark'
      ? {
          primary: 'bg-white text-[#071124] shadow-[0_1px_2px_rgba(0,0,0,0.08)] hover:bg-[#EDF3F8] hover:shadow-[0_8px_20px_rgba(0,0,0,0.16)]',
          secondary: 'border border-white/30 bg-white/[0.02] text-white hover:border-white/70 hover:bg-white/[0.08]',
          gold: 'border border-white/25 bg-transparent text-white hover:border-[#4FD4F5] hover:text-[#4FD4F5]',
          ghost: 'text-[#4FD4F5] hover:text-white',
        }
      : {
          primary: 'bg-[#0B162C] text-white shadow-[0_1px_2px_rgba(11,22,44,0.12)] hover:bg-[#172848] hover:shadow-[0_8px_20px_rgba(11,22,44,0.16)]',
          secondary: 'border border-[#CBD5E1] bg-white text-[#0B162C] hover:border-[#0B162C] hover:bg-[#F8FAFC]',
          gold: 'border border-[#CBD5E1] bg-white text-[#0B162C] hover:border-[#036988] hover:text-[#036988]',
          ghost: 'text-[#036988] hover:text-[#0B162C]',
        };

  return `${base} ${pad} ${variants[variant]} ${className}`;
}

export function Button(props: ButtonProps) {
  const { variant = 'primary', tone = 'light', className = '', children } = props;
  const classes = getClasses(variant, tone, className);

  if ('to' in props && typeof props.to === 'string') {
    return (
      <Link to={props.to} onClick={props.onClick} className={classes}>
        {children}
      </Link>
    );
  }

  if ('href' in props && typeof props.href === 'string') {
    const { href, onClick, target, rel } = props as ButtonAsAnchor;
    const isExternal = /^https?:/i.test(href);
    return (
      <a
        href={href}
        onClick={onClick}
        className={classes}
        target={target ?? (isExternal ? '_blank' : undefined)}
        rel={rel ?? (isExternal ? 'noopener noreferrer' : undefined)}
      >
        {children}
      </a>
    );
  }

  const { to: _to, href: _href, variant: _v, tone: _t, className: _c, children: _ch, ...rest } =
    props as ButtonAsButton;
  return (
    <button {...rest} className={classes}>
      {children}
    </button>
  );
}
