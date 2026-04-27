import type { Variants } from 'framer-motion';

/* ---------------- EASINGS ---------------- */
/* Snappy, editorial. Anchor of the feel. */
type Ease = [number, number, number, number];
export const easeOutExpo: Ease = [0.16, 1, 0.3, 1];
export const easeInOutQuart: Ease = [0.76, 0, 0.24, 1];
export const easeOutBack: Ease = [0.34, 1.56, 0.64, 1];
export const spring = { type: 'spring' as const, stiffness: 220, damping: 28, mass: 0.8 };
export const softSpring = { type: 'spring' as const, stiffness: 120, damping: 20, mass: 1 };

/* ---------------- VIEWPORT ---------------- */
export const viewportOnce = { once: true, margin: '-12% 0px -12% 0px' } as const;
export const viewportRepeat = { once: false, margin: '-15% 0px -15% 0px' } as const;

/* ---------------- BUILDING BLOCKS ---------------- */
export const stagger = (delay = 0.07, base = 0.05): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren: delay, delayChildren: base } }
});

export const riseUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.95, ease: easeOutExpo } }
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.9, ease: easeOutExpo } }
};

export const slideRight: Variants = {
  hidden: { opacity: 0, x: -36 },
  show: { opacity: 1, x: 0, transition: { duration: 0.85, ease: easeOutExpo } }
};

export const titleRow: Variants = {
  hidden: { y: '110%' },
  show: { y: '0%', transition: { duration: 1.05, ease: easeOutExpo } }
};

export const titleWord: Variants = {
  hidden: { y: '105%', opacity: 0 },
  show: {
    y: '0%',
    opacity: 1,
    transition: { duration: 0.9, ease: easeOutExpo }
  }
};

export const panelDrop: Variants = {
  hidden: { opacity: 0, y: 60, scale: 0.94, rotate: -3 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotate: 0,
    transition: { duration: 1.1, ease: easeOutExpo }
  }
};

export const cardLift: Variants = {
  rest: { y: 0, rotate: 0 },
  hover: { y: -6, rotate: 0.4, transition: { type: 'spring', stiffness: 320, damping: 22 } }
};

export const drawLine: Variants = {
  hidden: { scaleX: 0, opacity: 0.6 },
  show: {
    scaleX: 1,
    opacity: 1,
    transition: { duration: 1.4, ease: easeOutExpo }
  }
};

export const wordReveal: Variants = {
  hidden: { y: '110%', opacity: 0 },
  show: {
    y: '0%',
    opacity: 1,
    transition: { duration: 0.7, ease: easeOutExpo }
  }
};

/* Hover magnetism for primary buttons */
export const magneticHover = {
  rest: { scale: 1 },
  hover: { scale: 1.04, transition: { type: 'spring', stiffness: 400, damping: 18 } },
  tap: { scale: 0.96 }
};
