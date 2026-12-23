/**
 * Quick Collect — Standardized Motion Presets (Phase 2 · motion/react)
 * Engineered for 60–120fps fintech tactility with prefers-reduced-motion compliance.
 */

export const qcEase = {
  /** Primary UI transitions (hover, dropdowns, accordions) */
  standard: [0.2, 0.8, 0.2, 1] as const,
  /** Scroll-in reveals & modal entrances */
  decelerate: [0.16, 1, 0.3, 1] as const,
};

export const qcSpring = {
  /** Tactile segmented pills (Standard/Promo layoutId), Swap button spin */
  snappy: { type: "spring" as const, stiffness: 520, damping: 36, mass: 0.8 },
  /** Modals (Download App QR, Country Selector) & Liquid Glass push notification */
  smooth: { type: "spring" as const, stiffness: 320, damping: 30, mass: 0.9 },
  /** Subtle 3D tilt / hover float on Virtual Card & eSIM showcase */
  gentle: { type: "spring" as const, stiffness: 180, damping: 24, mass: 1.0 },
};

export const qcReveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.48, ease: qcEase.decelerate },
};

export const qcModalOverlay = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.18, ease: qcEase.standard },
};

export const qcModalDialog = {
  initial: { opacity: 0, scale: 0.96, y: 12 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.97, y: 8 },
  transition: qcSpring.smooth,
};

export const qcDropdownPanel = {
  initial: { opacity: 0, y: -6, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -4, scale: 0.98 },
  transition: { duration: 0.16, ease: qcEase.decelerate },
};
