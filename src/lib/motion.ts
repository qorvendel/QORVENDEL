/**
 * QORVENDEL Global Motion Design System
 * ---------------------------------------------------------------------------
 * Centralized timing, easing, and variant tokens ensuring one disciplined,
 * enterprise-grade motion language across all routes and components.
 *
 * Timing ranges:
 * - Micro interactions : 120–200ms
 * - Hover / button     : 160–240ms
 * - Content reveals    : 400–700ms
 * - Section transitions: 500–800ms
 * - Page transitions   : 250–400ms
 */

export const MOTION_EASE = {
  /** Primary entrance & scroll reveal — crisp deceleration, zero overshoot */
  out: [0.22, 1, 0.36, 1] as const,
  /** State transitions (tabs, drawers, dropdowns, accordions) */
  inOut: [0.4, 0, 0.2, 1] as const,
  /** Subtle opacity & micro-feedback */
  subtle: [0.25, 0.1, 0.25, 1] as const,
} as const;

export const MOTION_DURATION = {
  micro: 0.16,
  hover: 0.2,
  page: 0.28,
  reveal: 0.54,
  section: 0.66,
  heroBg: 0.78,
} as const;

export const MOTION_STAGGER = {
  tight: 0.04,
  base: 0.06,
  hero: 0.075,
} as const;

export const MOTION_VIEWPORT = {
  once: true,
  amount: 0.12,
} as const;

export const MOTION_TRANSITION = {
  reveal: {
    duration: MOTION_DURATION.reveal,
    ease: MOTION_EASE.out,
  },
  section: {
    duration: MOTION_DURATION.section,
    ease: MOTION_EASE.out,
  },
  page: {
    duration: MOTION_DURATION.page,
    ease: MOTION_EASE.out,
  },
  dropdown: {
    duration: 0.22,
    ease: MOTION_EASE.out,
  },
  accordion: {
    duration: 0.28,
    ease: MOTION_EASE.inOut,
  },
  tabPanel: {
    duration: 0.24,
    ease: MOTION_EASE.out,
  },
} as const;
