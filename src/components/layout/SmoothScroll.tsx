"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { useReducedMotion } from "motion/react";

/**
 * Lightweight Desktop Smooth Scroll Inertia (Lenis) for standard flow pages.
 * Automatically stays inactive on pages using the pinned LemFi `<ChapterDeck />`
 * (`[data-chapter-deck="pinned"]`), on touch mobile/tablet, and under reduced motion.
 */
export function SmoothScroll() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (prefersReducedMotion || typeof window === "undefined") return;

    const desktopQuery = window.matchMedia(
      "(min-width: 1024px) and (pointer: fine)",
    );
    if (!desktopQuery.matches) return;

    const lenis = new Lenis({
      duration: 0.65,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
      wheelMultiplier: 1.05,
      prevent: (node) => {
        if (document.querySelector('[data-chapter-deck="pinned"]')) return true;
        if (document.body.style.overflow === "hidden") return true;
        return Boolean(
          node.closest("dialog[open]") ||
            node.closest("[data-lenis-prevent]") ||
            node.closest("[role='listbox']"),
        );
      },
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [prefersReducedMotion]);

  return null;
}
