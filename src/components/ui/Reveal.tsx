import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MOTION_DURATION, MOTION_EASE, MOTION_VIEWPORT } from '../../lib/motion';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  duration?: number;
  className?: string;
}

/**
 * Scroll-triggered content reveal using Framer Motion's IntersectionObserver
 * engine. Triggers once when entering the viewport, animates only transform +
 * opacity, and degrades to immediate visibility under prefers-reduced-motion.
 */
export function Reveal({
  children,
  delay = 0,
  y = 14,
  x = 0,
  duration = MOTION_DURATION.reveal,
  className = '',
}: RevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={MOTION_VIEWPORT}
      transition={{
        duration,
        delay: Math.min(delay, 0.24),
        ease: MOTION_EASE.out,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Editorial headline reveal with restrained vertical settle.
 */
export function TextReveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={MOTION_VIEWPORT}
      transition={{
        duration: MOTION_DURATION.section,
        delay: Math.min(delay, 0.24),
        ease: MOTION_EASE.out,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Refined image reveal with subtle opacity + scale settle (no continuous
 * parallax scroll listeners, zero layout shift, GPU-composited).
 */
export function ParallaxImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  loading = 'lazy',
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  distance?: number;
  loading?: 'lazy' | 'eager';
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div className={`relative overflow-hidden ${className}`}>
        <img
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          className={`block h-full w-full object-cover ${imgClassName}`}
        />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.025 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={MOTION_VIEWPORT}
      transition={{ duration: MOTION_DURATION.section, ease: MOTION_EASE.out }}
      className={`relative overflow-hidden ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        className={`block h-full w-full object-cover transition-transform duration-500 ease-out ${imgClassName}`}
      />
    </motion.div>
  );
}

/**
 * Architectural hairline rule that draws cleanly from left to right on reveal.
 */
export function HairlineRule({
  tone = 'light',
  className = '',
}: {
  tone?: 'dark' | 'light';
  className?: string;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div
        className={`h-px w-full ${tone === 'dark' ? 'bg-white/15' : 'bg-[#E2E8F0]'} ${className}`}
        aria-hidden="true"
      />
    );
  }

  return (
    <motion.div
      initial={{ scaleX: 0, opacity: 0 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={MOTION_VIEWPORT}
      transition={{ duration: MOTION_DURATION.section, ease: MOTION_EASE.out }}
      style={{ transformOrigin: 'left center' }}
      className={`h-px w-full ${tone === 'dark' ? 'bg-white/15' : 'bg-[#E2E8F0]'} ${className}`}
      aria-hidden="true"
    />
  );
}
